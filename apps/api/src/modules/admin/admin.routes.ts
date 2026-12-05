import { Router } from 'express';
import { z } from 'zod';
import { StaffRoleCode } from '@prisma/client';
import {
  adminOrderUpdateSchema,
  adminRepairUpdateSchema,
  couponUpsertSchema,
  normalizePhone,
  productUpsertSchema,
  staffCreateSchema
} from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { requirePermission } from '../../middleware/rbac.js';
import { createImageUploadMiddleware, validateUploadedImageBuffers } from '../../middleware/upload.js';
import { validateBody } from '../../middleware/validate.js';
import { recordAuditLog } from '../../services/audit.service.js';
import { hashPassword } from '../../services/auth.service.js';
import { dispatchNotification } from '../../services/notification.service.js';
import { storeVerifiedImage } from '../../services/storage.service.js';
import { toOrderDTO, toProductDTO, toRepairDTO } from '../../utils/formatters.js';
import { getUuidParam } from '../../utils/params.js';

export const adminRouter = Router();

adminRouter.use(requireStaff);

const adminUpload = createImageUploadMiddleware(5);

// 1. Dashboard Overview + Chart Series
adminRouter.get('/dashboard', requirePermission('dashboard:view'), async (_req, res) => {
  const now = new Date();
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const last14Days = new Date(startOfDay.getTime() - 13 * 24 * 60 * 60 * 1000);

  const [
    nonCancelledOrders,
    pendingOrdersCount,
    totalProducts,
    inventories,
    totalCustomers,
    repairs,
    topOrderItems
  ] = await Promise.all([
    prisma.order.findMany({
      where: { status: { not: 'CANCELLED' } },
      select: { totalUsd: true, createdAt: true }
    }),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.product.count(),
    prisma.inventory.findMany({ select: { quantity: true, lowStockThreshold: true } }),
    prisma.customer.count(),
    prisma.repairBooking.findMany({
      select: { status: true, problemCategory: true, finalCostUsd: true, createdAt: true }
    }),
    prisma.orderItem.groupBy({
      by: ['productNameEn'],
      _sum: { quantity: true, lineTotalUsd: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 6
    })
  ]);

  const totalRevenueUsd =
    Math.round(nonCancelledOrders.reduce((acc, o) => acc + Number(o.totalUsd), 0) * 100) / 100;
  const todaySalesUsd =
    Math.round(
      nonCancelledOrders
        .filter((o) => o.createdAt >= startOfDay)
        .reduce((acc, o) => acc + Number(o.totalUsd), 0) * 100
    ) / 100;
  const monthlySalesUsd =
    Math.round(
      nonCancelledOrders
        .filter((o) => o.createdAt >= startOfMonth)
        .reduce((acc, o) => acc + Number(o.totalUsd), 0) * 100
    ) / 100;

  const lowStockProducts = inventories.filter((i) => i.quantity <= i.lowStockThreshold).length;
  const pendingRepairs = repairs.filter(
    (r) => !['COMPLETED', 'CANCELLED'].includes(r.status)
  ).length;
  const completedRepairs = repairs.filter((r) => r.status === 'COMPLETED').length;

  // Build real 14-day sales series from DB orders
  const dailyMap = new Map<string, number>();
  for (let i = 0; i < 14; i++) {
    const d = new Date(last14Days.getTime() + i * 24 * 60 * 60 * 1000);
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const o of nonCancelledOrders) {
    if (o.createdAt >= last14Days) {
      const key = o.createdAt.toISOString().slice(0, 10);
      dailyMap.set(key, Math.round(((dailyMap.get(key) ?? 0) + Number(o.totalUsd)) * 100) / 100);
    }
  }

  // Monthly revenue (last 6 months)
  const monthlyMap = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    monthlyMap.set(d.toISOString().slice(0, 7), 0);
  }
  for (const o of nonCancelledOrders) {
    const key = o.createdAt.toISOString().slice(0, 7);
    if (monthlyMap.has(key)) {
      monthlyMap.set(key, Math.round(((monthlyMap.get(key) ?? 0) + Number(o.totalUsd)) * 100) / 100);
    }
  }

  // Repair statistics grouped by status
  const repairByStatus = new Map<string, number>();
  for (const r of repairs) {
    repairByStatus.set(r.status, (repairByStatus.get(r.status) ?? 0) + 1);
  }

  res.json({
    success: true,
    data: {
      kpis: {
        totalRevenueUsd,
        todaySalesUsd,
        monthlySalesUsd,
        totalOrders: nonCancelledOrders.length,
        pendingOrders: pendingOrdersCount,
        totalProducts,
        lowStockProducts,
        totalCustomers,
        pendingRepairs,
        completedRepairs
      },
      charts: {
        dailySales: [...dailyMap.entries()].map(([date, amountUsd]) => ({ date, amountUsd })),
        monthlyRevenue: [...monthlyMap.entries()].map(([month, amountUsd]) => ({ month, amountUsd })),
        productSales: topOrderItems.map((i) => ({
          name: i.productNameEn,
          quantity: i._sum.quantity ?? 0,
          revenueUsd: Number(i._sum.lineTotalUsd ?? 0)
        })),
        repairStats: [...repairByStatus.entries()].map(([status, count]) => ({ status, count })),
        inventoryHealth: {
          inStock: inventories.filter((i) => i.quantity > i.lowStockThreshold).length,
          lowStock: inventories.filter((i) => i.quantity > 0 && i.quantity <= i.lowStockThreshold).length,
          outOfStock: inventories.filter((i) => i.quantity === 0).length
        }
      }
    }
  });
});

// 2. Secure Image Upload Endpoints
adminRouter.post(
  '/uploads/:folder',
  requirePermission('products:write'),
  adminUpload.array('files', 5),
  validateUploadedImageBuffers,
  async (req, res) => {
    const folder =
      req.params.folder === 'branding'
        ? 'branding'
        : req.params.folder === 'repairs'
          ? 'repairs'
          : 'products';
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      throw new AppError(400, 'NO_FILES', 'Please attach at least one image file');
    }

    const uploaded = [];
    for (const file of files) {
      uploaded.push(await storeVerifiedImage({ buffer: file.buffer, folder }));
    }
    res.status(201).json({ success: true, data: uploaded });
  }
);

// 3. Product CRUD
adminRouter.get('/products', requirePermission('products:read'), async (_req, res) => {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      category: true,
      brand: true,
      images: true,
      specifications: true,
      inventory: true
    }
  });
  res.json({ success: true, data: products.map(toProductDTO) });
});

adminRouter.post(
  '/products',
  requirePermission('products:write'),
  validateBody(productUpsertSchema),
  async (req, res) => {
    const body = req.body as z.infer<typeof productUpsertSchema>;
    const initialStock = body.stockQuantity ?? 0;

    const created = await prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          sku: body.sku,
          slug: body.slug,
          nameKm: body.nameKm,
          nameEn: body.nameEn,
          shortDescKm: body.shortDescKm ?? null,
          shortDescEn: body.shortDescEn ?? null,
          descriptionKm: body.descriptionKm ?? null,
          descriptionEn: body.descriptionEn ?? null,
          categoryId: body.categoryId,
          brandId: body.brandId ?? null,
          regularPriceUsd: body.regularPriceUsd,
          salePriceUsd: body.salePriceUsd ?? null,
          warrantyKm: body.warrantyKm ?? null,
          warrantyEn: body.warrantyEn ?? null,
          isFeatured: body.isFeatured,
          isPopular: body.isPopular,
          isActive: body.isActive,
          images: body.imageUrls
            ? {
                create: body.imageUrls.map((img, idx) => ({
                  url: img.url,
                  altKm: img.altKm ?? null,
                  altEn: img.altEn ?? null,
                  isPrimary: img.isPrimary || idx === 0,
                  sortOrder: idx
                }))
              }
            : undefined,
          specifications: body.specifications
            ? {
                create: body.specifications.map((s, idx) => ({
                  specKeyKm: s.specKeyKm,
                  specKeyEn: s.specKeyEn,
                  specValueKm: s.specValueKm,
                  specValueEn: s.specValueEn,
                  sortOrder: s.sortOrder ?? idx
                }))
              }
            : undefined
        }
      });

      const inv = await tx.inventory.create({
        data: {
          productId: product.id,
          quantity: initialStock,
          lowStockThreshold: body.lowStockThreshold ?? 3
        }
      });

      if (initialStock > 0) {
        await tx.inventoryMovement.create({
          data: {
            inventoryId: inv.id,
            movementType: 'INITIAL_STOCK',
            quantityDelta: initialStock,
            quantityAfter: initialStock,
            reason: 'Initial stock on product creation',
            createdById: req.user?.userId ?? null
          }
        });
      }

      return tx.product.findUniqueOrThrow({
        where: { id: product.id },
        include: { category: true, brand: true, images: true, specifications: true, inventory: true }
      });
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'PRODUCT_CREATED',
      entityType: 'Product',
      entityId: created.id,
      ipAddress: req.ip,
      details: { sku: created.sku, nameEn: created.nameEn }
    });

    res.status(201).json({ success: true, data: toProductDTO(created) });
  }
);

adminRouter.put(
  '/products/:id',
  requirePermission('products:write'),
  validateBody(productUpsertSchema),
  async (req, res) => {
    const productId = getUuidParam(req, 'id');
    const body = req.body as z.infer<typeof productUpsertSchema>;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.productSpecification.deleteMany({ where: { productId } });
      if (body.imageUrls) {
        await tx.productImage.deleteMany({ where: { productId } });
      }

      await tx.product.update({
        where: { id: productId },
        data: {
          sku: body.sku,
          slug: body.slug,
          nameKm: body.nameKm,
          nameEn: body.nameEn,
          shortDescKm: body.shortDescKm ?? null,
          shortDescEn: body.shortDescEn ?? null,
          descriptionKm: body.descriptionKm ?? null,
          descriptionEn: body.descriptionEn ?? null,
          categoryId: body.categoryId,
          brandId: body.brandId ?? null,
          regularPriceUsd: body.regularPriceUsd,
          salePriceUsd: body.salePriceUsd ?? null,
          warrantyKm: body.warrantyKm ?? null,
          warrantyEn: body.warrantyEn ?? null,
          isFeatured: body.isFeatured,
          isPopular: body.isPopular,
          isActive: body.isActive,
          ...(body.imageUrls
            ? {
                images: {
                  create: body.imageUrls.map((img, idx) => ({
                    url: img.url,
                    altKm: img.altKm ?? null,
                    altEn: img.altEn ?? null,
                    isPrimary: img.isPrimary || idx === 0,
                    sortOrder: idx
                  }))
                }
              }
            : {}),
          ...(body.specifications
            ? {
                specifications: {
                  create: body.specifications.map((s, idx) => ({
                    specKeyKm: s.specKeyKm,
                    specKeyEn: s.specKeyEn,
                    specValueKm: s.specValueKm,
                    specValueEn: s.specValueEn,
                    sortOrder: s.sortOrder ?? idx
                  }))
                }
              }
            : {})
        }
      });

      if (body.lowStockThreshold !== undefined) {
        await tx.inventory.updateMany({
          where: { productId },
          data: { lowStockThreshold: body.lowStockThreshold }
        });
      }

      return tx.product.findUniqueOrThrow({
        where: { id: productId },
        include: { category: true, brand: true, images: true, specifications: true, inventory: true }
      });
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: productId,
      ipAddress: req.ip
    });

    res.json({ success: true, data: toProductDTO(updated) });
  }
);

adminRouter.delete('/products/:id', requirePermission('products:write'), async (req, res) => {
  const productId = getUuidParam(req, 'id');
  const orderRefs = await prisma.orderItem.count({ where: { productId } });
  if (orderRefs > 0) {
    // Preserve order history integrity: deactivate instead of hard-delete
    await prisma.product.update({ where: { id: productId }, data: { isActive: false } });
  } else {
    await prisma.product.delete({ where: { id: productId } });
  }

  await recordAuditLog({
    userId: req.user?.userId,
    action: orderRefs > 0 ? 'PRODUCT_DEACTIVATED' : 'PRODUCT_DELETED',
    entityType: 'Product',
    entityId: productId,
    ipAddress: req.ip
  });

  res.json({ success: true, data: { archivedOrDeleted: true } });
});

// 4. Order Management
adminRouter.get('/orders', requirePermission('orders:read'), async (req, res) => {
  const statusFilter = typeof req.query.status === 'string' ? req.query.status : undefined;
  const orders = await prisma.order.findMany({
    where: statusFilter ? { status: statusFilter as never } : undefined,
    orderBy: { createdAt: 'desc' },
    include: { items: true, payment: true }
  });
  res.json({ success: true, data: orders.map(toOrderDTO) });
});

adminRouter.patch(
  '/orders/:id',
  requirePermission('orders:write'),
  validateBody(adminOrderUpdateSchema),
  async (req, res) => {
    const orderId = getUuidParam(req, 'id');
    const body = req.body as z.infer<typeof adminOrderUpdateSchema>;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.order.findUnique({
        where: { id: orderId },
        include: { items: true, payment: true }
      });
      if (!existing) {
        throw new AppError(404, 'ORDER_NOT_FOUND', 'Order not found');
      }

      if (body.paymentStatus && !req.user!.permissions.includes('payments:verify') && !req.user!.roles.includes('ADMINISTRATOR')) {
        throw new AppError(403, 'FORBIDDEN', 'Permission payments:verify is required to update payment status');
      }

      // Restore stock if cancelling a non-cancelled order
      if (body.orderStatus === 'CANCELLED' && existing.status !== 'CANCELLED') {
        for (const item of existing.items) {
          const inv = await tx.inventory.findUnique({ where: { productId: item.productId } });
          if (inv) {
            const after = inv.quantity + item.quantity;
            await tx.inventory.update({ where: { id: inv.id }, data: { quantity: after } });
            await tx.inventoryMovement.create({
              data: {
                inventoryId: inv.id,
                movementType: 'ORDER_RESTORE',
                quantityDelta: item.quantity,
                quantityAfter: after,
                reason: `Order ${existing.orderNumber} cancelled`,
                referenceId: existing.orderNumber,
                createdById: req.user?.userId ?? null
              }
            });
          }
        }
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          ...(body.orderStatus ? { status: body.orderStatus } : {}),
          ...(body.deliveryNote !== undefined ? { deliveryNote: body.deliveryNote } : {})
        }
      });

      if (existing.payment && (body.paymentStatus || body.paymentReference !== undefined)) {
        await tx.payment.update({
          where: { id: existing.payment.id },
          data: {
            ...(body.paymentStatus ? { status: body.paymentStatus } : {}),
            ...(body.paymentReference !== undefined ? { reference: body.paymentReference } : {}),
            ...(body.paymentStatus === 'PAID'
              ? { verifiedAt: new Date(), verifiedByUserId: req.user?.userId }
              : {})
          }
        });
      }

      return tx.order.findUniqueOrThrow({
        where: { id: orderId },
        include: { items: true, payment: true }
      });
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'ORDER_UPDATED',
      entityType: 'Order',
      entityId: orderId,
      ipAddress: req.ip,
      details: body
    });

    if (body.orderStatus === 'CONFIRMED') {
      await dispatchNotification({
        audience: 'ADMIN',
        eventType: 'ORDER_CONFIRMED',
        title: `Order Confirmed: ${updated.orderNumber}`,
        message: `Order ${updated.orderNumber} was confirmed.`
      });
    }

    res.json({ success: true, data: toOrderDTO(updated) });
  }
);

// 5. Repair Management + Technician Assignment + Parts + Repair Photos
adminRouter.get('/technicians', requirePermission('repairs:read'), async (_req, res) => {
  const techs = await prisma.technician.findMany({
    include: { staff: { include: { user: { select: { id: true, fullName: true, phone: true } } } } }
  });
  res.json({
    success: true,
    data: techs.map((t) => ({
      id: t.id,
      fullName: t.staff.user.fullName,
      phone: t.staff.user.phone,
      specialty: t.specialty,
      isAvailable: t.isAvailable
    }))
  });
});

adminRouter.get('/repairs', requirePermission('repairs:read'), async (req, res) => {
  const status = typeof req.query.status === 'string' ? req.query.status : undefined;
  const bookings = await prisma.repairBooking.findMany({
    where: status ? { status: status as never } : undefined,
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

adminRouter.patch(
  '/repairs/:id',
  requirePermission('repairs:write'),
  validateBody(adminRepairUpdateSchema),
  async (req, res) => {
    const repairId = getUuidParam(req, 'id');
    const body = req.body as z.infer<typeof adminRepairUpdateSchema>;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.repairBooking.findUnique({ where: { id: repairId } });
      if (!existing) {
        throw new AppError(404, 'REPAIR_NOT_FOUND', 'Repair booking not found');
      }

      if (body.partsUsed && body.partsUsed.length > 0) {
        for (const part of body.partsUsed) {
          if (part.productId) {
            const inv = await tx.inventory.findUnique({ where: { productId: part.productId } });
            if (inv) {
              const dec = await tx.inventory.updateMany({
                where: { id: inv.id, quantity: { gte: part.quantity } },
                data: { quantity: { decrement: part.quantity } }
              });
              if (dec.count === 0) {
                throw new AppError(
                  400,
                  'INSUFFICIENT_PART_STOCK',
                  `Not enough stock for spare part "${part.partName}"`
                );
              }
              await tx.inventoryMovement.create({
                data: {
                  inventoryId: inv.id,
                  movementType: 'REPAIR_PART_USAGE',
                  quantityDelta: -part.quantity,
                  quantityAfter: inv.quantity - part.quantity,
                  reason: `Used on repair ${existing.bookingNumber}`,
                  referenceId: existing.bookingNumber,
                  createdById: req.user?.userId ?? null
                }
              });
            }
          }

          await tx.repairPart.create({
            data: {
              repairBookingId: repairId,
              productId: part.productId ?? null,
              partName: part.partName,
              quantity: part.quantity,
              unitCostUsd: part.unitCostUsd
            }
          });
        }
      }

      const nextStatus = body.status ?? existing.status;
      await tx.repairBooking.update({
        where: { id: repairId },
        data: {
          status: nextStatus,
          ...(body.technicianId !== undefined ? { technicianId: body.technicianId } : {}),
          ...(body.inspectionNotes !== undefined ? { inspectionNotes: body.inspectionNotes } : {}),
          ...(body.estimatedCostUsd !== undefined ? { estimatedCostUsd: body.estimatedCostUsd } : {}),
          ...(body.finalCostUsd !== undefined ? { finalCostUsd: body.finalCostUsd } : {}),
          ...(nextStatus === 'COMPLETED' && !existing.completedAt ? { completedAt: new Date() } : {})
        }
      });

      if (body.status || body.publicNoteKm || body.publicNoteEn) {
        await tx.repairUpdate.create({
          data: {
            repairBookingId: repairId,
            status: nextStatus,
            noteKm: body.publicNoteKm ?? null,
            noteEn: body.publicNoteEn ?? null,
            createdById: req.user?.userId ?? null
          }
        });
      }

      return tx.repairBooking.findUniqueOrThrow({
        where: { id: repairId },
        include: {
          technician: { include: { staff: { include: { user: true } } } },
          images: true,
          updates: true,
          parts: true
        }
      });
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'REPAIR_UPDATED',
      entityType: 'RepairBooking',
      entityId: repairId,
      ipAddress: req.ip,
      details: body
    });

    if (body.status) {
      await dispatchNotification({
        audience: 'ADMIN',
        eventType: body.status === 'COMPLETED' ? 'REPAIR_COMPLETED' : 'REPAIR_STATUS_UPDATE',
        title: `Repair ${updated.bookingNumber}: ${body.status}`,
        message: `Repair booking ${updated.bookingNumber} status updated to ${body.status}.`
      });
    }

    res.json({ success: true, data: toRepairDTO(updated) });
  }
);

adminRouter.post(
  '/repairs/:id/photos',
  requirePermission('repairs:write'),
  adminUpload.array('photos', 5),
  validateUploadedImageBuffers,
  async (req, res) => {
    const repairId = getUuidParam(req, 'id');
    const files = Array.isArray(req.files) ? req.files : [];
    if (files.length === 0) {
      throw new AppError(400, 'NO_FILES', 'No photos provided');
    }

    const createdImages = [];
    for (const file of files) {
      const stored = await storeVerifiedImage({ buffer: file.buffer, folder: 'repairs' });
      const img = await prisma.repairImage.create({
        data: {
          repairBookingId: repairId,
          url: stored.url,
          stage: 'TECHNICIAN_REPORT'
        }
      });
      createdImages.push(img);
    }

    res.status(201).json({ success: true, data: createdImages });
  }
);

// 6. Customers Directory
adminRouter.get('/customers', requirePermission('customers:read'), async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const customers = await prisma.customer.findMany({
    where: q
      ? {
          OR: [
            { fullName: { contains: q, mode: 'insensitive' } },
            { phone: { contains: q, mode: 'insensitive' } },
            { email: { contains: q, mode: 'insensitive' } }
          ]
        }
      : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      orders: { select: { id: true, orderNumber: true, totalUsd: true, status: true, createdAt: true } },
      repairBookings: { select: { id: true, bookingNumber: true, status: true, createdAt: true } }
    }
  });

  res.json({ success: true, data: customers });
});

// 7. Staff & RBAC Management
adminRouter.get('/staff', requirePermission('staff:manage'), async (_req, res) => {
  const staff = await prisma.staff.findMany({
    include: {
      user: {
        include: {
          roles: { include: { role: true } }
        }
      },
      technician: true
    },
    orderBy: { createdAt: 'desc' }
  });

  res.json({
    success: true,
    data: staff.map((s) => ({
      id: s.id,
      userId: s.userId,
      fullName: s.user.fullName,
      phone: s.user.phone,
      email: s.user.email,
      title: s.title,
      isActive: s.user.isActive,
      roles: s.user.roles.map((ur) => ur.role.code),
      isTechnician: Boolean(s.technician)
    }))
  });
});

adminRouter.post(
  '/staff',
  requirePermission('staff:manage'),
  validateBody(staffCreateSchema),
  async (req, res) => {
    const body = req.body as z.infer<typeof staffCreateSchema>;
    const normalizedPhone = normalizePhone(body.phone);
    const passwordHash = await hashPassword(body.password);

    const created = await prisma.$transaction(async (tx) => {
      const role = await tx.role.findUnique({ where: { code: body.role as StaffRoleCode } });
      if (!role) {
        throw new AppError(400, 'ROLE_NOT_FOUND', 'Role not seeded in database');
      }

      const user = await tx.user.create({
        data: {
          fullName: body.fullName,
          phone: normalizedPhone,
          email: body.email.toLowerCase(),
          passwordHash,
          userType: 'STAFF'
        }
      });

      const staff = await tx.staff.create({
        data: {
          userId: user.id,
          title: body.title ?? role.name
        }
      });

      await tx.userRole.create({
        data: { userId: user.id, roleId: role.id }
      });

      if (body.isTechnician || body.role === 'REPAIR_TECHNICIAN') {
        await tx.technician.create({
          data: { staffId: staff.id }
        });
      }

      return { user, staff, role };
    });

    await recordAuditLog({
      userId: req.user?.userId,
      action: 'STAFF_CREATED',
      entityType: 'Staff',
      entityId: created.staff.id,
      ipAddress: req.ip,
      details: { email: created.user.email, role: created.role.code }
    });

    res.status(201).json({
      success: true,
      data: {
        id: created.staff.id,
        userId: created.user.id,
        fullName: created.user.fullName,
        email: created.user.email,
        role: created.role.code
      }
    });
  }
);

// 8. Coupons Management
adminRouter.get('/coupons', requirePermission('coupons:manage'), async (_req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ success: true, data: coupons });
});

adminRouter.post(
  '/coupons',
  requirePermission('coupons:manage'),
  validateBody(couponUpsertSchema),
  async (req, res) => {
    const b = req.body as z.infer<typeof couponUpsertSchema>;
    const coupon = await prisma.coupon.create({
      data: {
        code: b.code,
        discountType: b.discountType,
        discountValue: b.discountValue,
        minOrderUsd: b.minOrderUsd,
        maxUses: b.maxUses ?? null,
        isActive: b.isActive,
        expiresAt: b.expiresAt ? new Date(b.expiresAt) : null
      }
    });
    res.status(201).json({ success: true, data: coupon });
  }
);

// 9. Reviews Moderation
adminRouter.get('/reviews', requirePermission('reviews:moderate'), async (_req, res) => {
  const reviews = await prisma.review.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      customer: { select: { fullName: true, phone: true } },
      product: { select: { nameEn: true } }
    }
  });
  res.json({ success: true, data: reviews });
});

adminRouter.patch('/reviews/:id', requirePermission('reviews:moderate'), async (req, res) => {
  const reviewId = getUuidParam(req, 'id');
  const isPublished = Boolean(req.body?.isPublished);
  const review = await prisma.review.update({
    where: { id: reviewId },
    data: { isPublished }
  });
  res.json({ success: true, data: review });
});

// 10. Audit Logs & Contact Inquiries
adminRouter.get('/audit-logs', requirePermission('audit:view'), async (_req, res) => {
  const logs = await prisma.auditLog.findMany({
    take: 150,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { fullName: true, email: true } } }
  });
  res.json({ success: true, data: logs });
});

adminRouter.get('/inquiries', requirePermission('customers:read'), async (_req, res) => {
  const rows = await prisma.contactInquiry.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  res.json({ success: true, data: rows });
});
