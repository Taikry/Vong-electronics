import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';

export const categoriesRouter = Router();

const categoryCreateSchema = z.object({
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/),
  nameKm: z.string().trim().min(1).max(160),
  nameEn: z.string().trim().min(1).max(160),
  parentId: z.string().uuid().nullable().optional(),
  sortOrder: z.number().int().min(0).default(0)
});

categoriesRouter.get('/', async (_req, res) => {
  const all = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { nameEn: 'asc' }]
  });

  const roots = all.filter((c) => !c.parentId);
  const tree = roots.map((root) => ({
    id: root.id,
    slug: root.slug,
    nameKm: root.nameKm,
    nameEn: root.nameEn,
    parentId: null,
    sortOrder: root.sortOrder,
    children: all
      .filter((c) => c.parentId === root.id)
      .map((child) => ({
        id: child.id,
        slug: child.slug,
        nameKm: child.nameKm,
        nameEn: child.nameEn,
        parentId: child.parentId,
        sortOrder: child.sortOrder
      }))
  }));

  res.json({ success: true, data: tree });
});

categoriesRouter.post(
  '/',
  requireStaff,
  requirePermission('products:write'),
  validateBody(categoryCreateSchema),
  async (req, res) => {
    const category = await prisma.category.create({
      data: {
        slug: req.body.slug,
        nameKm: req.body.nameKm,
        nameEn: req.body.nameEn,
        parentId: req.body.parentId ?? null,
        sortOrder: req.body.sortOrder
      }
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: category.id,
      ipAddress: req.ip
    });

    res.status(201).json({ success: true, data: category });
  }
);
