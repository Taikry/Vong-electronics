import { Router } from 'express';
import { inventoryAdjustSchema } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { requirePermission } from '../../middleware/rbac.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';
import { dispatchNotification } from '../../services/notification.service.js';

export const inventoryRouter = Router();

inventoryRouter.use(requireStaff);

inventoryRouter.get('/', requirePermission('inventory:read'), async (req, res) => {
  const lowStockOnly = req.query.lowStock === 'true';

  const rows = await prisma.inventory.findMany({
    include: {
      product: {
        include: { category: true }
      }
    },
    orderBy: { quantity: 'asc' }
  });

  const filtered = lowStockOnly ? rows.filter((r) => r.quantity <= r.lowStockThreshold) : rows;

  res.json({
    success: true,
    data: filtered.map((r) => ({
      id: r.id,
      productId: r.productId,
      sku: r.product.sku,
      nameKm: r.product.nameKm,
      nameEn: r.product.nameEn,
      categoryNameKm: r.product.category.nameKm,
      categoryNameEn: r.product.category.nameEn,
      quantity: r.quantity,
      lowStockThreshold: r.lowStockThreshold,
      isLowStock: r.quantity <= r.lowStockThreshold,
      updatedAt: r.updatedAt.toISOString()
    }))
  });
});

inventoryRouter.get('/movements', requirePermission('inventory:read'), async (_req, res) => {
  const movements = await prisma.inventoryMovement.findMany({
    take: 100,
    orderBy: { createdAt: 'desc' },
    include: {
      inventory: {
        include: { product: { select: { sku: true, nameKm: true, nameEn: true } } }
      },
      createdBy: { select: { fullName: true } }
    }
  });

  res.json({
    success: true,
    data: movements.map((m) => ({
      id: m.id,
      sku: m.inventory.product.sku,
      productNameKm: m.inventory.product.nameKm,
      productNameEn: m.inventory.product.nameEn,
      movementType: m.movementType,
      quantityDelta: m.quantityDelta,
      quantityAfter: m.quantityAfter,
      reason: m.reason,
      referenceId: m.referenceId,
      actorName: m.createdBy?.fullName ?? null,
      createdAt: m.createdAt.toISOString()
    }))
  });
});

inventoryRouter.post(
  '/adjust',
  requirePermission('inventory:write'),
  validateBody(inventoryAdjustSchema),
  async (req, res) => {
    const { productId, quantityDelta, reason } = req.body;

    const result = await prisma.$transaction(async (tx) => {
      const inv = await tx.inventory.findUnique({
        where: { productId },
        include: { product: true }
      });
      if (!inv) {
        throw new AppError(404, 'INVENTORY_NOT_FOUND', 'Inventory record not found');
      }

      const nextQty = inv.quantity + quantityDelta;
      if (nextQty < 0) {
        throw new AppError(400, 'NEGATIVE_STOCK', 'Stock quantity cannot become negative');
      }

      const updated = await tx.inventory.update({
        where: { id: inv.id },
        data: { quantity: nextQty }
      });

      const movement = await tx.inventoryMovement.create({
        data: {
          inventoryId: inv.id,
          movementType: quantityDelta > 0 ? 'RESTOCK' : 'MANUAL_ADJUSTMENT',
          quantityDelta,
          quantityAfter: nextQty,
          reason,
          createdById: req.user?.userId ?? null
        }
      });

      return { inv, updated, movement };
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'INVENTORY_ADJUSTED',
      entityType: 'Inventory',
      entityId: result.updated.id,
      ipAddress: req.ip,
      details: { productId, quantityDelta, quantityAfter: result.updated.quantity, reason }
    });

    if (result.updated.quantity <= result.updated.lowStockThreshold) {
      await dispatchNotification({
        audience: 'ADMIN',
        eventType: 'LOW_STOCK_WARNING',
        title: `Low Stock Alert: ${result.inv.product.sku}`,
        message: `${result.inv.product.nameEn} stock is now ${result.updated.quantity}.`
      });
    }

    res.json({ success: true, data: result.updated });
  }
);
