import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';

export const brandsRouter = Router();

const brandCreateSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  name: z.string().trim().min(1).max(120),
  logoUrl: z.string().trim().max(500).nullable().optional()
});

brandsRouter.get('/', async (_req, res) => {
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
  res.json({ success: true, data: brands });
});

brandsRouter.post(
  '/',
  requireStaff,
  requirePermission('products:write'),
  validateBody(brandCreateSchema),
  async (req, res) => {
    const brand = await prisma.brand.create({
      data: {
        slug: req.body.slug,
        name: req.body.name,
        logoUrl: req.body.logoUrl ?? null
      }
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'BRAND_CREATED',
      entityType: 'Brand',
      entityId: brand.id,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, data: brand });
  }
);
