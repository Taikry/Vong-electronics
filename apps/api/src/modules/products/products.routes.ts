import { Router } from 'express';
import { z } from 'zod';
import type { Prisma } from '@prisma/client';
import { reviewCreateSchema } from '@vong/shared';
import { prisma } from '../../config/prisma.js';
import { requireAuth } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';
import { validateBody, validateQuery } from '../../middleware/validate.js';
import { toProductDTO } from '../../utils/formatters.js';
import { getStringParam } from '../../utils/params.js';

export const productsRouter = Router();

const productListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(120).optional(),
  brand: z.string().trim().max(120).optional(),
  featured: z.enum(['true', 'false']).optional(),
  popular: z.enum(['true', 'false']).optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  sort: z.enum(['newest', 'price_asc', 'price_desc', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(60).default(12)
});

productsRouter.get('/', validateQuery(productListQuerySchema), async (req, res) => {
  const query = req.validatedQuery as z.infer<typeof productListQuerySchema>;
  const where: Prisma.ProductWhereInput = { isActive: true };

  if (query.q) {
    where.OR = [
      { nameKm: { contains: query.q, mode: 'insensitive' } },
      { nameEn: { contains: query.q, mode: 'insensitive' } },
      { sku: { contains: query.q, mode: 'insensitive' } },
      { shortDescKm: { contains: query.q, mode: 'insensitive' } },
      { shortDescEn: { contains: query.q, mode: 'insensitive' } }
    ];
  }

  if (query.category) {
    const cat = await prisma.category.findFirst({
      where: {
        OR: [{ slug: query.category }, ...(z.string().uuid().safeParse(query.category).success ? [{ id: query.category }] : [])]
      },
      include: { children: true }
    });
    if (cat) {
      const catIds = [cat.id, ...cat.children.map((c) => c.id)];
      where.categoryId = { in: catIds };
    } else {
      res.json({
        success: true,
        data: [],
        meta: { page: query.page, pageSize: query.pageSize, total: 0, totalPages: 0 }
      });
      return;
    }
  }

  if (query.brand) {
    where.brand = { slug: query.brand };
  }

  if (query.featured === 'true') where.isFeatured = true;
  if (query.popular === 'true') where.isPopular = true;

  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.regularPriceUsd = {
      ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
      ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {})
    };
  }

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === 'price_asc'
      ? { regularPriceUsd: 'asc' }
      : query.sort === 'price_desc'
        ? { regularPriceUsd: 'desc' }
        : query.sort === 'popular'
          ? { isPopular: 'desc' }
          : { createdAt: 'desc' };

  const skip = (query.page - 1) * query.pageSize;

  const [rows, total] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip,
      take: query.pageSize,
      include: {
        category: true,
        brand: true,
        images: true,
        specifications: true,
        inventory: true
      }
    }),
    prisma.product.count({ where })
  ]);

  res.json({
    success: true,
    data: rows.map(toProductDTO),
    meta: {
      page: query.page,
      pageSize: query.pageSize,
      total,
      totalPages: Math.ceil(total / query.pageSize)
    }
  });
});

productsRouter.get('/reviews/verified', async (_req, res) => {
  const reviews = await prisma.review.findMany({
    where: { isVerified: true, isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 12,
    include: {
      customer: { select: { fullName: true } },
      product: { select: { slug: true, nameKm: true, nameEn: true } }
    }
  });

  res.json({
    success: true,
    data: reviews.map((r) => ({
      id: r.id,
      customerName: r.customer.fullName,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
      product: r.product
    }))
  });
});

productsRouter.get('/:slugOrId', async (req, res) => {
  const slugOrId = getStringParam(req, 'slugOrId');
  const isUuid = z.string().uuid().safeParse(slugOrId).success;

  const product = await prisma.product.findFirst({
    where: {
      isActive: true,
      ...(isUuid ? { OR: [{ id: slugOrId }, { slug: slugOrId }] } : { slug: slugOrId })
    },
    include: {
      category: true,
      brand: true,
      images: true,
      specifications: true,
      inventory: true
    }
  });

  if (!product) {
    throw new AppError(404, 'PRODUCT_NOT_FOUND', 'Product not found');
  }

  const [related, reviews] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        categoryId: product.categoryId,
        id: { not: product.id }
      },
      take: 4,
      include: {
        category: true,
        brand: true,
        images: true,
        specifications: true,
        inventory: true
      }
    }),
    prisma.review.findMany({
      where: { productId: product.id, isVerified: true, isPublished: true },
      orderBy: { createdAt: 'desc' },
      include: { customer: { select: { fullName: true } } }
    })
  ]);

  res.json({
    success: true,
    data: {
      product: toProductDTO(product),
      related: related.map(toProductDTO),
      reviews: reviews.map((r) => ({
        id: r.id,
        customerName: r.customer.fullName,
        rating: r.rating,
        comment: r.comment,
        createdAt: r.createdAt.toISOString()
      }))
    }
  });
});

productsRouter.post('/reviews', requireAuth, validateBody(reviewCreateSchema), async (req, res) => {
  if (!req.user?.customerId) {
    throw new AppError(403, 'CUSTOMER_REQUIRED', 'Customer account is required to submit a review');
  }

  const { productId, orderId, repairBookingId, rating, comment } = req.body;

  if (orderId) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, customerId: req.user.customerId, status: 'COMPLETED' },
      include: { items: true }
    });
    if (!order) {
      throw new AppError(403, 'ORDER_NOT_ELIGIBLE', 'Only completed orders owned by you can be reviewed');
    }
    if (productId && !order.items.some((i) => i.productId === productId)) {
      throw new AppError(400, 'PRODUCT_NOT_IN_ORDER', 'Product is not part of this order');
    }
  } else if (repairBookingId) {
    const repair = await prisma.repairBooking.findFirst({
      where: { id: repairBookingId, customerId: req.user.customerId, status: 'COMPLETED' }
    });
    if (!repair) {
      throw new AppError(403, 'REPAIR_NOT_ELIGIBLE', 'Only completed repairs owned by you can be reviewed');
    }
  } else {
    throw new AppError(400, 'VERIFICATION_LINK_REQUIRED', 'Reviews must reference a completed order or repair');
  }

  const created = await prisma.review.create({
    data: {
      customerId: req.user.customerId,
      productId: productId ?? null,
      orderId: orderId ?? null,
      repairBookingId: repairBookingId ?? null,
      rating,
      comment,
      isVerified: true,
      isPublished: false // Admin moderates before public display
    }
  });

  res.status(201).json({ success: true, data: created });
});
