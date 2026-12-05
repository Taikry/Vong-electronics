import { Router } from 'express';
import { businessSettingsUpdateSchema } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';
import { toPublicSettingsDTO } from '../../utils/formatters.js';

export const settingsRouter = Router();

settingsRouter.get('/', async (_req, res) => {
  const row = await prisma.businessSetting.findUnique({ where: { id: 'default' } });
  res.json({ success: true, data: toPublicSettingsDTO(row) });
});

settingsRouter.put(
  '/',
  requireStaff,
  requirePermission('settings:manage'),
  validateBody(businessSettingsUpdateSchema),
  async (req, res) => {
    const body = req.body;
    const fields = {
      businessName: body.businessName,
      taglineKm: body.taglineKm,
      taglineEn: body.taglineEn,
      phone: body.phone,
      telegramUrl: body.telegramUrl,
      facebookUrl: body.facebookUrl,
      googleMapsUrl: body.googleMapsUrl,
      email: body.email || null,
      streetAddressKm: body.streetAddressKm || null,
      streetAddressEn: body.streetAddressEn || null,
      businessHoursKm: body.businessHoursKm || null,
      businessHoursEn: body.businessHoursEn || null,
      logoUrl: body.logoUrl || null,
      defaultLanguage: body.defaultLanguage,
      defaultCurrency: body.defaultCurrency,
      exchangeRateKhr: body.exchangeRateKhr,
      defaultDeliveryFeeUsd: body.defaultDeliveryFeeUsd,
      warrantyPolicyKm: body.warrantyPolicyKm || null,
      warrantyPolicyEn: body.warrantyPolicyEn || null,
      abaAccountName: body.abaAccountName || null,
      abaAccountNumber: body.abaAccountNumber || null,
      bakongAccountId: body.bakongAccountId || null,
      seoTitleKm: body.seoTitleKm || null,
      seoTitleEn: body.seoTitleEn || null,
      seoDescriptionKm: body.seoDescriptionKm || null,
      seoDescriptionEn: body.seoDescriptionEn || null,
      ebikeVideoUrl: body.ebikeVideoUrl || null,
      repairVideoUrl: body.repairVideoUrl || null
    };

    const updated = await prisma.businessSetting.upsert({
      where: { id: 'default' },
      update: fields,
      create: {
        id: 'default',
        ...fields
      }
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'SETTINGS_UPDATED',
      entityType: 'BusinessSetting',
      entityId: 'default',
      ipAddress: req.ip
    });

    res.json({ success: true, data: toPublicSettingsDTO(updated) });
  }
);
