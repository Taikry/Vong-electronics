import { Router } from 'express';
import { prisma } from '../../config/prisma.js';
import { requireStaff } from '../../middleware/auth.js';
import { requirePermission } from '../../middleware/rbac.js';

export const reportsRouter = Router();

reportsRouter.use(requireStaff, requirePermission('reports:view'));

reportsRouter.get('/overview', async (_req, res) => {
  const now = new Date();
  const startOfDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startOfWeek = new Date(startOfDay.getTime() - 6 * 24 * 60 * 60 * 1000);
  const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));

  const [orders, repairs, orderItems, inventory, customers] = await Promise.all([
    prisma.order.findMany({
      where: { status: { not: 'CANCELLED' } },
      select: { totalUsd: true, createdAt: true, status: true }
    }),
    prisma.repairBooking.findMany({
      where: { status: { not: 'CANCELLED' } },
      select: { finalCostUsd: true, estimatedCostUsd: true, status: true, createdAt: true, problemCategory: true }
    }),
    prisma.orderItem.groupBy({
      by: ['productId', 'sku', 'productNameKm', 'productNameEn'],
      _sum: { quantity: true, lineTotalUsd: true },
      orderBy: { _sum: { lineTotalUsd: 'desc' } },
      take: 20
    }),
    prisma.inventory.findMany({
      include: { product: { select: { sku: true, nameKm: true, nameEn: true, regularPriceUsd: true } } },
      orderBy: { quantity: 'asc' }
    }),
    prisma.customer.findMany({
      include: {
        orders: { where: { status: { not: 'CANCELLED' } }, select: { totalUsd: true } },
        repairBookings: { select: { id: true, finalCostUsd: true } }
      },
      orderBy: { createdAt: 'desc' },
      take: 50
    })
  ]);

  const sumOrders = (since: Date) =>
    orders
      .filter((o) => o.createdAt >= since)
      .reduce((acc, o) => acc + Number(o.totalUsd), 0);

  const dailySales = Math.round(sumOrders(startOfDay) * 100) / 100;
  const weeklySales = Math.round(sumOrders(startOfWeek) * 100) / 100;
  const monthlySales = Math.round(sumOrders(startOfMonth) * 100) / 100;

  const repairRevenueUsd =
    Math.round(
      repairs
        .filter((r) => r.status === 'COMPLETED')
        .reduce((acc, r) => acc + Number(r.finalCostUsd ?? r.estimatedCostUsd ?? 0), 0) * 100
    ) / 100;

  res.json({
    success: true,
    data: {
      sales: {
        dailyUsd: dailySales,
        weeklyUsd: weeklySales,
        monthlyUsd: monthlySales,
        totalOrdersCount: orders.length
      },
      repairRevenue: {
        completedCount: repairs.filter((r) => r.status === 'COMPLETED').length,
        activeCount: repairs.filter((r) => r.status !== 'COMPLETED').length,
        totalRevenueUsd: repairRevenueUsd
      },
      productPerformance: orderItems.map((item) => ({
        productId: item.productId,
        sku: item.sku,
        nameKm: item.productNameKm,
        nameEn: item.productNameEn,
        unitsSold: item._sum.quantity ?? 0,
        revenueUsd: Math.round(Number(item._sum.lineTotalUsd ?? 0) * 100) / 100
      })),
      inventoryReport: inventory.map((inv) => ({
        sku: inv.product.sku,
        nameKm: inv.product.nameKm,
        nameEn: inv.product.nameEn,
        quantity: inv.quantity,
        lowStockThreshold: inv.lowStockThreshold,
        isLowStock: inv.quantity <= inv.lowStockThreshold,
        unitPriceUsd: Number(inv.product.regularPriceUsd)
      })),
      customerReport: customers.map((c) => ({
        id: c.id,
        fullName: c.fullName,
        phone: c.phone,
        ordersCount: c.orders.length,
        totalSpentUsd: Math.round(
          c.orders.reduce((acc, o) => acc + Number(o.totalUsd), 0) * 100
        ) / 100,
        repairsCount: c.repairBookings.length
      }))
    }
  });
});
