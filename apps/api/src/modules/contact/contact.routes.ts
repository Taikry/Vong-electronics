import { Router } from 'express';
import { contactInquirySchema, normalizePhone } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { repairPublicLimiter } from '../../middleware/rateLimit.js';
import { validateBody } from '../../middleware/validate.js';
import { dispatchNotification } from '../../services/notification.service.js';

export const contactRouter = Router();

contactRouter.post('/', repairPublicLimiter, validateBody(contactInquirySchema), async (req, res) => {
  const inquiry = await prisma.contactInquiry.create({
    data: {
      name: req.body.name,
      phone: normalizePhone(req.body.phone),
      subject: req.body.subject,
      message: req.body.message
    }
  });

  await dispatchNotification({
    audience: 'ADMIN',
    eventType: 'NEW_REPAIR_BOOKING',
    title: `Contact Inquiry: ${inquiry.subject}`,
    message: `From ${inquiry.name} (${inquiry.phone}): ${inquiry.message.slice(0, 140)}`
  });

  res.status(201).json({ success: true, data: { id: inquiry.id, submitted: true } });
});
