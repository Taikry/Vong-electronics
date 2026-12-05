import crypto from 'node:crypto';
import { Router } from 'express';
import { z } from 'zod';
import {
  OFFICIAL_BUSINESS_DEFAULTS,
  checkoutSchema,
  normalizePhone
} from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { CART_COOKIE_NAME } from '../../services/auth.service.js';
import { dispatchNotification } from '../../services/notification.service.js';
import { initializePaymentSession } from '../../services/payment.service.js';
import { calculateOrderPricing } from '../../services/pricing.service.js';
import { toOrderDTO } from '../../utils/formatters.js';
import { getStringParam } from '../../utils/params.js';

export const ordersRouter = Router();

const extendedCheckoutSchema = checkoutSchema.extend({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        quantity: z.number().int().min(1).max(99)
      })
    )
    .optional()
});

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VE-ORD-${y}${m}${d}-${rand}`;
}

ordersRouter.post('/', validateBody(extendedCheckoutSchema), async (req, res) => {
  const body = req.body as z.infer<typeof extendedCheckoutSchema>;
  const normalizedPhone = normalizePhone(body.phone);

  // Resolve cart items from customer/session cart or fallback payload items
  let requestedItems: Array<{ productId: string; quantity: number }> = [];
  let cartIdToClear: string | null = null;

  if (req.user?.customerId) {
    const cart = await prisma.cart.findFirst({
      where: { customerId: req.user.customerId },
      include: { items: true }
    });
    if (cart && cart.items.length > 0) {
      cartIdToClear = cart.id;
      requestedItems = cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    }
  } else if (req.cookies?.[CART_COOKIE_NAME]) {
    const cart = await prisma.cart.findUnique({
      where: { sessionKey: req.cookies[CART_COOKIE_NAME] },
      include: { items: true }
    });
    if (cart && cart.items.length > 0) {
      cartIdToClear = cart.id;
      requestedItems = cart.items.map((i) => ({ productId: i.productId, quantity: i.quantity }));
    }
  }

  if (requestedItems.length === 0 && body.items && body.items.length > 0) {
    requestedItems = body.items;
  }

  if (requestedItems.length === 0) {
    throw new AppError(400, 'EMPTY_CART', 'Your shopping cart is empty');
  }

  // Merge duplicate productIds safely
  const qtyByProduct = new Map<string, number>();
  for (const item of requestedItems) {
    qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
  }
  const productIds = [...qtyByProduct.keys()];

  const orderNumber = generateOrderNumber();

  const result = await prisma.$transaction(async (tx) => {
    const [products, settings] = await Promise.all([
      tx.product.findMany({
        where: { id: { in: productIds }, isActive: true },
        include: { inventory: true }
      }),
      tx.businessSetting.findUnique({ where: { id: 'default' } })
    ]);

    if (products.length !== productIds.length) {
      throw new AppError(400, 'UNAVAILABLE_PRODUCT', 'One or more products are no longer available');
    }

    // Validate price & atomically deduct stock
    const lowStockTriggered: Array<{ sku: string; nameEn: string; remaining: number }> = [];
    for (const p of products) {
      const effectiveUnitPrice =
        p.salePriceUsd !== null && Number(p.salePriceUsd) < Number(p.regularPriceUsd)
          ? Number(p.salePriceUsd)
          : Number(p.regularPriceUsd);
      if (effectiveUnitPrice <= 0) {
        throw new AppError(
          400,
          'PRICE_ON_INQUIRY',
          `Product ${p.nameEn} is priced upon inquiry. Please contact VONG ELECTRONICS directly.`
        );
      }
      const qty = qtyByProduct.get(p.id)!;
      if (!p.inventory) {
        throw new AppError(400, 'INSUFFICIENT_STOCK', `Product ${p.nameEn} is out of stock`);
      }

      const updatedInv = await tx.inventory.updateMany({
        where: {
          id: p.inventory.id,
          quantity: { gte: qty }
        },
        data: {
          quantity: { decrement: qty }
        }
      });

      if (updatedInv.count === 0) {
        throw new AppError(
          400,
          'INSUFFICIENT_STOCK',
          `Insufficient stock for ${p.nameEn}. Available: ${p.inventory.quantity}`
        );
      }

      const afterQty = p.inventory.quantity - qty;
      await tx.inventoryMovement.create({
        data: {
          inventoryId: p.inventory.id,
          movementType: 'ORDER_DEDUCTION',
          quantityDelta: -qty,
          quantityAfter: afterQty,
          reason: `Order ${orderNumber}`,
          referenceId: orderNumber,
          createdById: req.user?.userId ?? null
        }
      });

      if (afterQty <= p.inventory.lowStockThreshold) {
        lowStockTriggered.push({ sku: p.sku, nameEn: p.nameEn, remaining: afterQty });
      }
    }

    // Validate coupon inside transaction
    let appliedCoupon: {
      id: string;
      code: string;
      discountType: 'PERCENT' | 'FIXED_USD';
      discountValue: number;
      minOrderUsd: number;
    } | null = null;

    if (body.couponCode && body.couponCode.trim()) {
      const c = await tx.coupon.findUnique({
        where: { code: body.couponCode.trim().toUpperCase() }
      });
      if (!c || !c.isActive || (c.expiresAt && c.expiresAt <= new Date())) {
        throw new AppError(400, 'INVALID_COUPON', 'Coupon code is invalid or expired');
      }
      if (c.maxUses !== null && c.usedCount >= c.maxUses) {
        throw new AppError(400, 'COUPON_LIMIT_REACHED', 'Coupon usage limit has been reached');
      }
      appliedCoupon = {
        id: c.id,
        code: c.code,
        discountType: c.discountType,
        discountValue: Number(c.discountValue),
        minOrderUsd: Number(c.minOrderUsd)
      };
    }

    const deliveryFeeUsd = Number(
      settings?.defaultDeliveryFeeUsd ?? OFFICIAL_BUSINESS_DEFAULTS.defaultDeliveryFeeUsd
    );
    const exchangeRateKhr =
      settings?.exchangeRateKhr ?? OFFICIAL_BUSINESS_DEFAULTS.exchangeRateKhr;

    const pricing = calculateOrderPricing({
      items: products.map((p) => ({
        productId: p.id,
        regularPriceUsd: Number(p.regularPriceUsd),
        salePriceUsd: p.salePriceUsd !== null ? Number(p.salePriceUsd) : null,
        quantity: qtyByProduct.get(p.id)!
      })),
      deliveryFeeUsd,
      exchangeRateKhr,
      coupon: appliedCoupon,
      currency: body.currency
    });

    if (appliedCoupon && pricing.discountUsd === 0) {
      throw new AppError(
        400,
        'COUPON_MIN_ORDER',
        `Minimum order of $${appliedCoupon.minOrderUsd} USD required for coupon ${appliedCoupon.code}`
      );
    }

    if (appliedCoupon) {
      await tx.coupon.update({
        where: { id: appliedCoupon.id },
        data: { usedCount: { increment: 1 } }
      });
    }

    // Resolve or upsert customer profile
    let customerId = req.user?.customerId ?? null;
    if (!customerId) {
      const existingCustomer = await tx.customer.findUnique({ where: { phone: normalizedPhone } });
      if (existingCustomer) {
        customerId = existingCustomer.id;
      } else {
        const newCustomer = await tx.customer.create({
          data: {
            fullName: body.customerName,
            phone: normalizedPhone
          }
        });
        customerId = newCustomer.id;
      }
    }

    const paymentInit = await initializePaymentSession({
      orderNumber,
      method: body.paymentMethod,
      amountUsd: pricing.totalUsd,
      amountKhr: pricing.totalKhr,
      currency: body.currency,
      paymentReference: body.paymentReference
    });

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        customerId,
        couponId: appliedCoupon?.id ?? null,
        customerName: body.customerName,
        phone: normalizedPhone,
        deliveryAddress: body.deliveryAddress,
        locationLink: body.locationLink || null,
        notes: body.notes || null,
        status: 'PENDING',
        currency: body.currency,
        subtotalUsd: pricing.subtotalUsd,
        discountUsd: pricing.discountUsd,
        deliveryFeeUsd: pricing.deliveryFeeUsd,
        totalUsd: pricing.totalUsd,
        totalKhr: pricing.totalKhr,
        items: {
          create: products.map((p) => {
            const line = pricing.lineItems.find((l) => l.productId === p.id)!;
            return {
              productId: p.id,
              sku: p.sku,
              productNameKm: p.nameKm,
              productNameEn: p.nameEn,
              unitPriceUsd: line.unitPriceUsd,
              quantity: line.quantity,
              lineTotalUsd: line.lineTotalUsd
            };
          })
        },
        payment: {
          create: {
            method: body.paymentMethod,
            status: paymentInit.status,
            amountUsd: pricing.totalUsd,
            amountKhr: pricing.totalKhr,
            reference: paymentInit.reference,
            providerTxnId: paymentInit.providerTxnId,
            qrPayload: paymentInit.qrPayload
          }
        }
      },
      include: {
        items: true,
        payment: true
      }
    });

    if (cartIdToClear) {
      await tx.cartItem.deleteMany({ where: { cartId: cartIdToClear } });
    }

    return { createdOrder, paymentInit, lowStockTriggered };
  });

  // Non-blocking notifications
  await dispatchNotification({
    audience: 'ADMIN',
    eventType: 'NEW_ORDER',
    title: `New Order ${result.createdOrder.orderNumber}`,
    message: `Customer ${result.createdOrder.customerName} (${result.createdOrder.phone}) placed an order totaling $${Number(result.createdOrder.totalUsd).toFixed(2)}.`,
    metaJson: { orderId: result.createdOrder.id, orderNumber: result.createdOrder.orderNumber }
  });

  for (const ls of result.lowStockTriggered) {
    await dispatchNotification({
      audience: 'ADMIN',
      eventType: 'LOW_STOCK_WARNING',
      title: `Low Stock Alert: ${ls.sku}`,
      message: `${ls.nameEn} (${ls.sku}) has only ${ls.remaining} item(s) left in inventory.`
    });
  }

  res.status(201).json({
    success: true,
    data: {
      order: toOrderDTO(result.createdOrder),
      paymentInstructions: result.paymentInit.instructions,
      khqrIntegrationConfigured: result.paymentInit.integrationConfigured,
      qrPayload: result.paymentInit.qrPayload
    }
  });
});

ordersRouter.get('/my', requireAuth, async (req, res) => {
  if (!req.user?.customerId) {
    res.json({ success: true, data: [] });
    return;
  }

  const orders = await prisma.order.findMany({
    where: { customerId: req.user.customerId },
    orderBy: { createdAt: 'desc' },
    include: { items: true, payment: true }
  });

  res.json({ success: true, data: orders.map(toOrderDTO) });
});

ordersRouter.get('/:orderNumber', async (req, res) => {
  const orderNumber = getStringParam(req, 'orderNumber');
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { items: true, payment: true }
  });

  if (!order) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  }

  const isStaff = req.user?.userType === 'STAFF' && req.user.permissions.includes('orders:read');
  const isOwner = Boolean(req.user?.customerId && order.customerId === req.user.customerId);
  const phoneParam = typeof req.query.phone === 'string' ? normalizePhone(req.query.phone) : '';
  const phoneMatches = phoneParam !== '' && normalizePhone(order.phone) === phoneParam;

  if (!isStaff && !isOwner && !phoneMatches) {
    throw new AppError(403, 'FORBIDDEN', 'Verification is required to view this order');
  }

  res.json({ success: true, data: toOrderDTO(order) });
});
