import crypto from 'node:crypto';
import { Router } from 'express';
import {
  normalizePhone,
  repairBookingCreateSchema,
  repairTrackQuerySchema
} from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { repairPublicLimiter } from '../../middleware/rateLimit.js';
import { createImageUploadMiddleware, validateUploadedImageBuffers } from '../../middleware/upload.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { dispatchNotification } from '../../services/notification.service.js';
import { storeVerifiedImage } from '../../services/storage.service.js';
import { toRepairDTO } from '../../utils/formatters.js';

export const repairsRouter = Router();

const repairUpload = createImageUploadMiddleware(5);

function generateBookingNumber(): string {
  const now = new Date();
  const y = now.getUTCFullYear();
  const m = String(now.getUTCMonth() + 1).padStart(2, '0');
  const d = String(now.getUTCDate()).padStart(2, '0');
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `VE-REP-${y}${m}${d}-${rand}`;
}

repairsRouter.post(
  '/',
  repairPublicLimiter,
  repairUpload.array('photos', 5),
  validateUploadedImageBuffers,
  validateBody(repairBookingCreateSchema),
  async (req, res) => {
    const body = req.body;
    const normalizedPhone = normalizePhone(body.phone);
    const files = Array.isArray(req.files) ? req.files : [];

    const uploadedUrls: string[] = [];
    for (const file of files) {
      const stored = await storeVerifiedImage({
        buffer: file.buffer,
        folder: 'repairs'
      });
      uploadedUrls.push(stored.url);
    }

    const bookingNumber = generateBookingNumber();

    const booking = await prisma.$transaction(async (tx) => {
      let customerId = req.user?.customerId ?? null;
      if (!customerId) {
        const existingCustomer = await tx.customer.findUnique({ where: { phone: normalizedPhone } });
        if (existingCustomer) {
          customerId = existingCustomer.id;
        } else {
          const createdCustomer = await tx.customer.create({
            data: {
              fullName: body.customerName,
              phone: normalizedPhone
            }
          });
          customerId = createdCustomer.id;
        }
      }

      return tx.repairBooking.create({
        data: {
          bookingNumber,
          customerId,
          customerName: body.customerName,
          phone: normalizedPhone,
          bicycleBrand: body.bicycleBrand,
          bicycleModel: body.bicycleModel || '',
          bicycleType: body.bicycleType,
          problemCategory: body.problemCategory,
          problemDescription: body.problemDescription,
          preferredDate: body.preferredDate,
          preferredTime: body.preferredTime,
          additionalNotes: body.additionalNotes || null,
          status: 'BOOKING_RECEIVED',
          images: {
            create: uploadedUrls.map((url) => ({
              url,
              stage: 'CUSTOMER_SUBMISSION'
            }))
          },
          updates: {
            create: {
              status: 'BOOKING_RECEIVED',
              noteKm: 'បានទទួលការកក់សេវាជួសជុលរបស់លោកអ្នករួចរាល់។',
              noteEn: 'Repair booking received and queued for intake inspection.'
            }
          }
        },
        include: {
          technician: { include: { staff: { include: { user: true } } } },
          images: true,
          updates: true,
          parts: true
        }
      });
    });

    await dispatchNotification({
      audience: 'ADMIN',
      eventType: 'NEW_REPAIR_BOOKING',
      title: `New Repair Booking ${booking.bookingNumber}`,
      message: `${booking.customerName} (${booking.phone}) booked ${booking.bicycleBrand} (${booking.problemCategory}).`,
      metaJson: { repairId: booking.id, bookingNumber: booking.bookingNumber }
    });

    res.status(201).json({ success: true, data: toRepairDTO(booking) });
  }
);

repairsRouter.get(
  '/track',
  repairPublicLimiter,
  validateQuery(repairTrackQuerySchema),
  async (req, res) => {
    const query = req.validatedQuery as { bookingNumber: string; phone: string };
    const cleanNumber = query.bookingNumber.trim().toUpperCase();
    const normalizedPhone = normalizePhone(query.phone);

    const booking = await prisma.repairBooking.findUnique({
      where: { bookingNumber: cleanNumber },
      include: {
        technician: { include: { staff: { include: { user: true } } } },
        images: true,
        updates: true,
        parts: true
      }
    });

    if (!booking || normalizePhone(booking.phone) !== normalizedPhone) {
      throw new AppError(
        404,
        'REPAIR_NOT_FOUND',
        'No repair booking found matching that booking reference and phone number'
      );
    }

    res.json({ success: true, data: toRepairDTO(booking) });
  }
);

repairsRouter.get('/my', requireAuth, async (req, res) => {
  if (!req.user?.customerId) {
    res.json({ success: true, data: [] });
    return;
  }

  const bookings = await prisma.repairBooking.findMany({
    where: { customerId: req.user.customerId },
    orderBy: { createdAt: 'desc' },
    include: {
      technician: { include: { staff: { include: { user: true } } } },
      images: true,
      updates: true,
      parts: true
    }
  });

  res.json({ success: true, data: bookings.map(toRepairDTO) });
});
