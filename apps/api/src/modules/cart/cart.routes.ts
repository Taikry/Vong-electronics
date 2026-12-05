import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { cartItemMutationSchema, OFFICIAL_BUSINESS_DEFAULTS, type CartItemDTO } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { CART_COOKIE_NAME, generateRandomToken, getCookieOptions } from '../../services/auth.service.js';
import { calculateOrderPricing } from '../../services/pricing.service.js';
import { getUuidParam } from '../../utils/params.js';

export const cartRouter = Router();

async function getOrCreateCart(req: Request, res: Response) {
  if (req.user?.customerId) {
    let cart = await prisma.cart.findFirst({ where: { customerId: req.user.customerId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { customerId: req.user.customerId } });
    }
    // Merge guest cookie cart into customer cart if present
    const guestKey = req.cookies?.[CART_COOKIE_NAME];
    if (guestKey && typeof guestKey === 'string') {
      const guestCart = await prisma.cart.findUnique({
        where: { sessionKey: guestKey },
        include: { items: true }
      });
      if (guestCart && guestCart.id !== cart.id) {
        for (const gi of guestCart.items) {
          const existing = await prisma.cartItem.findUnique({
            where: { cartId_productId: { cartId: cart.id, productId: gi.productId } }
          });
          if (existing) {
            await prisma.cartItem.update({
              where: { id: existing.id },
              data: { quantity: Math.min(99, existing.quantity + gi.quantity) }
            });
          } else {
            await prisma.cartItem.create({
              data: { cartId: cart.id, productId: gi.productId, quantity: gi.quantity }
            });
          }
        }
        await prisma.cart.delete({ where: { id: guestCart.id } }).catch(() => undefined);
      }
      res.clearCookie(CART_COOKIE_NAME, getCookieOptions(true));
    }
    return cart;
  }

  let sessionKey = req.cookies?.[CART_COOKIE_NAME];
  if (sessionKey && typeof sessionKey === 'string') {
    const existing = await prisma.cart.findUnique({ where: { sessionKey } });
    if (existing) return existing;
  }

  sessionKey = generateRandomToken(24);
  res.cookie(CART_COOKIE_NAME, sessionKey, getCookieOptions(true, 30 * 24 * 60 * 60 * 1000));
  return prisma.cart.create({ data: { sessionKey } });
}

async function buildCartResponse(cartId: string, couponCode?: string) {
  const [items, settings] = await Promise.all([
    prisma.cartItem.findMany({
      where: { cartId },
      include: {
        product: {
          include: { images: true, inventory: true }
        }
      },
      orderBy: { createdAt: 'asc' }
    }),
    prisma.businessSetting.findUnique({ where: { id: 'default' } })
  ]);

  const activeItems = items.filter((i) => i.product.isActive);
  const dtoItems: CartItemDTO[] = activeItems.map((i) => {
    const reg = Number(i.product.regularPriceUsd);
    const sale = i.product.salePriceUsd !== null ? Number(i.product.salePriceUsd) : null;
    const unitPriceUsd = sale !== null && sale < reg ? sale : reg;
    const primaryImg = i.product.images.find((img) => img.isPrimary) ?? i.product.images[0];
    return {
      id: i.id,
      productId: i.productId,
      slug: i.product.slug,
      sku: i.product.sku,
      nameKm: i.product.nameKm,
      nameEn: i.product.nameEn,
      unitPriceUsd,
      quantity: i.quantity,
      stockQuantity: i.product.inventory?.quantity ?? 0,
      imageUrl: primaryImg?.url ?? null,
      lineTotalUsd: Math.round(unitPriceUsd * i.quantity * 100) / 100
    };
  });

  let validCoupon: {
    code: string;
    discountType: 'PERCENT' | 'FIXED_USD';
    discountValue: number;
    minOrderUsd: number;
  } | null = null;

  if (couponCode && couponCode.trim()) {
    const c = await prisma.coupon.findUnique({
      where: { code: couponCode.trim().toUpperCase() }
    });
    if (
      c &&
      c.isActive &&
      (!c.expiresAt || c.expiresAt > new Date()) &&
      (c.maxUses === null || c.usedCount < c.maxUses)
    ) {
      validCoupon = {
        code: c.code,
        discountType: c.discountType,
        discountValue: Number(c.discountValue),
        minOrderUsd: Number(c.minOrderUsd)
      };
    }
  }

  const pricing = calculateOrderPricing({
    items: activeItems.map((i) => ({
      productId: i.productId,
      regularPriceUsd: Number(i.product.regularPriceUsd),
      salePriceUsd: i.product.salePriceUsd !== null ? Number(i.product.salePriceUsd) : null,
      quantity: i.quantity
    })),
    deliveryFeeUsd: Number(settings?.defaultDeliveryFeeUsd ?? OFFICIAL_BUSINESS_DEFAULTS.defaultDeliveryFeeUsd),
    exchangeRateKhr: settings?.exchangeRateKhr ?? OFFICIAL_BUSINESS_DEFAULTS.exchangeRateKhr,
    coupon: validCoupon
  });

  return {
    items: dtoItems,
    appliedCoupon: validCoupon?.code ?? null,
    summary: {
      subtotalUsd: pricing.subtotalUsd,
      discountUsd: pricing.discountUsd,
      deliveryFeeUsd: pricing.deliveryFeeUsd,
      totalUsd: pricing.totalUsd,
      totalKhr: pricing.totalKhr
    }
  };
}

cartRouter.get('/', async (req, res) => {
  const couponCode = typeof req.query.couponCode === 'string' ? req.query.couponCode : undefined;
  const cart = await getOrCreateCart(req, res);
  const data = await buildCartResponse(cart.id, couponCode);
  res.json({ success: true, data });
});

cartRouter.post('/items', validateBody(cartItemMutationSchema), async (req, res) => {
  const { productId, quantity } = req.body;
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    include: { inventory: true }
  });
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }
  const effectiveUnitPrice =
    product.salePriceUsd !== null && Number(product.salePriceUsd) < Number(product.regularPriceUsd)
      ? Number(product.salePriceUsd)
      : Number(product.regularPriceUsd);
  if (effectiveUnitPrice <= 0) {
    throw new AppError(
      400,
      'PRICE_ON_INQUIRY',
      'This item is priced upon inquiry. Please contact VONG ELECTRONICS directly.'
    );
  }
  const available = product.inventory?.quantity ?? 0;

  const cart = await getOrCreateCart(req, res);
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } }
  });

  const targetQty = (existing?.quantity ?? 0) + quantity;
  if (targetQty > available) {
    throw new AppError(400, 'INSUFFICIENT_STOCK', `Only ${available} unit(s) available in stock`);
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: targetQty }
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId, quantity: targetQty }
    });
  }

  const data = await buildCartResponse(cart.id);
  res.json({ success: true, data });
});

const patchQtySchema = z.object({ quantity: z.number().int().min(1).max(99) });

cartRouter.patch('/items/:productId', validateBody(patchQtySchema), async (req, res) => {
  const productId = getUuidParam(req, 'productId');

  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true },
    include: { inventory: true }
  });
  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }

  const available = product.inventory?.quantity ?? 0;
  if (req.body.quantity > available) {
    throw new AppError(400, 'INSUFFICIENT_STOCK', `Only ${available} unit(s) available in stock`);
  }

  const cart = await getOrCreateCart(req, res);
  await prisma.cartItem.update({
    where: { cartId_productId: { cartId: cart.id, productId } },
    data: { quantity: req.body.quantity }
  });

  const data = await buildCartResponse(cart.id);
  res.json({ success: true, data });
});

cartRouter.delete('/items/:productId', async (req, res) => {
  const productId = getUuidParam(req, 'productId');
  const cart = await getOrCreateCart(req, res);
  await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId }
  });
  const data = await buildCartResponse(cart.id);
  res.json({ success: true, data });
});

cartRouter.delete('/', async (req, res) => {
  const cart = await getOrCreateCart(req, res);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  const data = await buildCartResponse(cart.id);
  res.json({ success: true, data });
});
