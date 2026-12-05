import { Router } from 'express';
import {
  deliveryAddressSchema,
  normalizePhone,
  updateProfileSchema
} from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody } from '../../middleware/validate.js';
import { toOrderDTO, toRepairDTO } from '../../utils/formatters.js';
import { getUuidParam } from '../../utils/params.js';

export const customersRouter = Router();

customersRouter.use(requireAuth);

customersRouter.get('/me', async (req, res) => {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: req.user!.userId },
    include: {
      customerProfile: {
        include: {
          deliveryAddresses: { orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }] }
        }
      }
    }
  });

  res.json({
    success: true,
    data: {
      id: user.id,
      fullName: user.fullName,
      phone: user.phone,
      email: user.email,
      addresses: user.customerProfile?.deliveryAddresses ?? []
    }
  });
});

customersRouter.patch('/me', validateBody(updateProfileSchema), async (req, res) => {
  const { fullName, phone, email } = req.body;
  const normalizedPhone = normalizePhone(phone);
  const cleanEmail = email && email.trim() !== '' ? email.trim().toLowerCase() : null;

  const updated = await prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: req.user!.userId },
      data: {
        fullName,
        phone: normalizedPhone,
        email: cleanEmail
      }
    });

    if (req.user?.customerId) {
      await tx.customer.update({
        where: { id: req.user.customerId },
        data: {
          fullName,
          phone: normalizedPhone,
          email: cleanEmail
        }
      });
    }

    return user;
  });

  res.json({
    success: true,
    data: {
      id: updated.id,
      fullName: updated.fullName,
      phone: updated.phone,
      email: updated.email
    }
  });
});

customersRouter.get('/me/addresses', async (req, res) => {
  if (!req.user?.customerId) {
    res.json({ success: true, data: [] });
    return;
  }
  const addresses = await prisma.deliveryAddress.findMany({
    where: { customerId: req.user.customerId },
    orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }]
  });
  res.json({ success: true, data: addresses });
});

customersRouter.post('/me/addresses', validateBody(deliveryAddressSchema), async (req, res) => {
  if (!req.user?.customerId) {
    throw new AppError(403, 'CUSTOMER_REQUIRED', 'Customer profile required');
  }
  const body = req.body;
  const created = await prisma.$transaction(async (tx) => {
    if (body.isDefault) {
      await tx.deliveryAddress.updateMany({
        where: { customerId: req.user!.customerId! },
        data: { isDefault: false }
      });
    }
    return tx.deliveryAddress.create({
      data: {
        customerId: req.user!.customerId!,
        label: body.label,
        recipientName: body.recipientName,
        phone: normalizePhone(body.phone),
        addressLine: body.addressLine,
        provinceOrCity: body.provinceOrCity || null,
        locationUrl: body.locationUrl || null,
        isDefault: Boolean(body.isDefault)
      }
    });
  });

  res.status(201).json({ success: true, data: created });
});

customersRouter.delete('/me/addresses/:id', async (req, res) => {
  const addressId = getUuidParam(req, 'id');
  if (!req.user?.customerId) {
    throw new AppError(403, 'CUSTOMER_REQUIRED', 'Customer profile required');
  }
  await prisma.deliveryAddress.deleteMany({
    where: { id: addressId, customerId: req.user.customerId }
  });
  res.json({ success: true, data: { deleted: true } });
});

customersRouter.get('/me/history', async (req, res) => {
  if (!req.user?.customerId) {
    res.json({ success: true, data: { orders: [], repairs: [] } });
    return;
  }

  const [orders, repairs] = await Promise.all([
    prisma.order.findMany({
      where: { customerId: req.user.customerId },
      orderBy: { createdAt: 'desc' },
      include: { items: true, payment: true }
    }),
    prisma.repairBooking.findMany({
      where: { customerId: req.user.customerId },
      orderBy: { createdAt: 'desc' },
      include: {
        technician: { include: { staff: { include: { user: true } } } },
        images: true,
        updates: true,
        parts: true
      }
    })
  ]);

  res.json({
    success: true,
    data: {
      orders: orders.map(toOrderDTO),
      repairs: repairs.map(toRepairDTO)
    }
  });
});
