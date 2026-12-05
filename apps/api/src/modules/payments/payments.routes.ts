import { Router } from 'express';
import { z } from 'zod';
import { normalizePhone } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { requirePermission } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';
import { dispatchNotification } from '../../services/notification.service.js';
import { verifyWebhookSignature } from '../../services/payment.service.js';
import { getStringParam, getUuidParam } from '../../utils/params.js';

export const paymentsRouter = Router();

paymentsRouter.get('/:orderNumber/status', async (req, res) => {
  const orderNumber = getStringParam(req, 'orderNumber');
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    include: { payment: true }
  });

  if (!order || !order.payment) {
    throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Payment record not found');
  }

  const isStaff = req.user?.userType === 'STAFF' && req.user.permissions.includes('orders:read');
  const isOwner = Boolean(req.user?.customerId && order.customerId === req.user.customerId);
  const phoneParam = typeof req.query.phone === 'string' ? normalizePhone(req.query.phone) : '';
  const phoneMatches = phoneParam !== '' && normalizePhone(order.phone) === phoneParam;

  if (!isStaff && !isOwner && !phoneMatches) {
    throw new AppError(403, 'FORBIDDEN', 'Verification is required to view payment status');
  }

  res.json({
    success: true,
    data: {
      orderNumber: order.orderNumber,
      method: order.payment.method,
      status: order.payment.status,
      amountUsd: Number(order.payment.amountUsd),
      amountKhr: order.payment.amountKhr,
      reference: order.payment.reference,
      verifiedAt: order.payment.verifiedAt?.toISOString() ?? null
    }
  });
});

// Official server-to-server Bakong KHQR webhook (authenticated via HMAC signature, never client browser)
const webhookPayloadSchema = z.object({
  orderNumber: z.string().min(4),
  providerTxnId: z.string().min(2),
  status: z.enum(['PAID', 'FAILED'])
});

paymentsRouter.post('/bakong/webhook', async (req, res) => {
  const rawBody = JSON.stringify(req.body ?? {});
  const sig = req.get('x-bakong-signature');
  if (!verifyWebhookSignature(rawBody, sig)) {
    throw new AppError(401, 'INVALID_WEBHOOK_SIGNATURE', 'Webhook signature verification failed');
  }

  const parsed = webhookPayloadSchema.parse(req.body);
  const order = await prisma.order.findUnique({
    where: { orderNumber: parsed.orderNumber },
    include: { payment: true }
  });

  if (!order || !order.payment) {
    throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: order.payment!.id },
      data: {
        status: parsed.status,
        providerTxnId: parsed.providerTxnId,
        verifiedAt: parsed.status === 'PAID' ? new Date() : null
      }
    });
    if (parsed.status === 'PAID' && order.status === 'PENDING') {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'CONFIRMED' }
      });
    }
  });

  await recordAuditLog({
    action: 'PAYMENT_WEBHOOK_PROCESSED',
    entityType: 'Payment',
    entityId: order.payment.id,
    ipAddress: req.ip,
    details: { orderNumber: order.orderNumber, status: parsed.status, providerTxnId: parsed.providerTxnId }
  });

  if (parsed.status === 'PAID') {
    await dispatchNotification({
      audience: 'ADMIN',
      eventType: 'PAYMENT_VERIFIED',
      title: `Payment Verified: ${order.orderNumber}`,
      message: `Bakong KHQR transaction ${parsed.providerTxnId} verified for $${Number(order.totalUsd).toFixed(2)}.`
    });
  }

  res.json({ success: true, data: { processed: true } });
});

const adminVerifySchema = z.object({
  status: z.enum(['PAID', 'FAILED', 'REFUNDED']),
  reference: z.string().trim().max(150).optional()
});

paymentsRouter.post(
  '/admin/:orderId/verify',
  requireStaff,
  requirePermission('payments:verify'),
  validateBody(adminVerifySchema),
  async (req, res) => {
    const orderId = getUuidParam(req, 'orderId');
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { payment: true }
    });
    if (!order || !order.payment) {
      throw new AppError(404, 'PAYMENT_NOT_FOUND', 'Order payment not found');
    }

    const { status, reference } = req.body;
    const updated = await prisma.$transaction(async (tx) => {
      const payment = await tx.payment.update({
        where: { id: order.payment!.id },
        data: {
          status,
          reference: reference ?? order.payment!.reference,
          verifiedAt: status === 'PAID' ? new Date() : null,
          verifiedByUserId: req.user!.userId
        }
      });

      if (status === 'PAID' && order.status === 'PENDING') {
        await tx.order.update({
          where: { id: order.id },
          data: { status: 'CONFIRMED' }
        });
      }

      return payment;
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'PAYMENT_MANUALLY_VERIFIED',
      entityType: 'Payment',
      entityId: updated.id,
      ipAddress: req.ip,
      details: { orderNumber: order.orderNumber, status, reference }
    });

    await dispatchNotification({
      audience: 'ADMIN',
      eventType: 'PAYMENT_VERIFIED',
      title: `Payment ${status}: ${order.orderNumber}`,
      message: `Staff marked payment for ${order.orderNumber} as ${status}.`
    });

    res.json({ success: true, data: updated });
  }
);
