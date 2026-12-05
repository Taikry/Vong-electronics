import crypto from 'node:crypto';
import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { OFFICIAL_BUSINESS_DEFAULTS } from '@vong/shared';

const mocks = vi.hoisted(() => {
  const adminUser = {
    id: '00000000-0000-4000-8000-000000000001',
    fullName: 'VONG Admin',
    phone: '098578910',
    email: 'admin@vong.local',
    passwordHash: '',
    userType: 'STAFF' as const,
    isActive: true,
    customerProfile: null,
    staffProfile: { id: '00000000-0000-4000-8000-000000000011' },
    roles: [
      {
        role: {
          code: 'ADMINISTRATOR',
          permissions: [
            { permission: { code: 'products:read' } },
            { permission: { code: 'products:write' } },
            { permission: { code: 'orders:read' } },
            { permission: { code: 'orders:write' } },
            { permission: { code: 'payments:verify' } },
            { permission: { code: 'repairs:read' } },
            { permission: { code: 'repairs:write' } },
            { permission: { code: 'settings:manage' } },
            { permission: { code: 'dashboard:view' } }
          ]
        }
      }
    ]
  };

  const sampleCategory = {
    id: '11111111-1111-4111-8111-111111111111',
    slug: 'electric-bicycles',
    nameKm: 'កង់អាគុយ',
    nameEn: 'Electric Bicycles',
    parentId: null,
    sortOrder: 1,
    isActive: true,
    children: []
  };

  const sampleProduct = {
    id: '22222222-2222-4222-8222-222222222222',
    sku: 'VE-BIKE-001',
    slug: 'vong-urban-ebike',
    nameKm: 'កង់អាគុយ VONG Urban',
    nameEn: 'VONG Urban E-Bike',
    shortDescKm: 'កង់អាគុយប្រចាំថ្ងៃ',
    shortDescEn: 'Daily commuter electric bicycle',
    descriptionKm: null,
    descriptionEn: null,
    categoryId: sampleCategory.id,
    brandId: null,
    regularPriceUsd: 590,
    salePriceUsd: 550,
    warrantyKm: 'ធានា ១ ឆ្នាំ',
    warrantyEn: '1 Year Warranty',
    isFeatured: true,
    isPopular: true,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    category: sampleCategory,
    brand: null,
    images: [],
    specifications: [
      {
        id: '33333333-3333-4333-8333-333333333333',
        productId: '22222222-2222-4222-8222-222222222222',
        specKeyKm: 'ប្រភេទ',
        specKeyEn: 'Type',
        specValueKm: 'កង់អាគុយ',
        specValueEn: 'Electric Bicycle',
        sortOrder: 0
      }
    ],
    inventory: {
      id: '44444444-4444-4444-8444-444444444444',
      productId: '22222222-2222-4222-8222-222222222222',
      quantity: 5,
      lowStockThreshold: 2
    }
  };

  const sampleRepair = {
    id: '55555555-5555-4555-8555-555555555555',
    bookingNumber: 'VE-REP-20261205-ABC123',
    customerId: '66666666-6666-4666-8666-666666666666',
    technicianId: null,
    customerName: 'Sok Dara',
    phone: '098578910',
    bicycleBrand: 'Tailg',
    bicycleModel: 'City',
    bicycleType: 'Standard E-Bike',
    problemCategory: 'BATTERY_INSPECTION',
    problemDescription: 'Battery range dropped sharply',
    preferredDate: '2026-12-10',
    preferredTime: '09:00 - 11:00',
    additionalNotes: null,
    status: 'BOOKING_RECEIVED',
    inspectionNotes: null,
    estimatedCostUsd: null,
    finalCostUsd: null,
    completedAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    technician: null,
    images: [],
    updates: [
      {
        id: '77777777-7777-4777-8777-777777777777',
        repairBookingId: '55555555-5555-4555-8555-555555555555',
        status: 'BOOKING_RECEIVED',
        noteKm: 'បានទទួល',
        noteEn: 'Booking received',
        createdAt: new Date()
      }
    ],
    parts: []
  };

  const prismaMock: Record<string, unknown> = {
    businessSetting: {
      findUnique: vi.fn().mockResolvedValue(null),
      upsert: vi.fn().mockImplementation(async ({ create }) => ({
        ...create,
        createdAt: new Date(),
        updatedAt: new Date()
      }))
    },
    userSession: {
      findUnique: vi.fn(),
      create: vi.fn().mockResolvedValue({ id: 'sess-1' }),
      delete: vi.fn().mockResolvedValue({})
    },
    category: {
      findMany: vi.fn().mockResolvedValue([sampleCategory]),
      findFirst: vi.fn().mockResolvedValue(sampleCategory)
    },
    product: {
      findMany: vi.fn().mockResolvedValue([sampleProduct]),
      count: vi.fn().mockResolvedValue(1),
      findFirst: vi.fn().mockResolvedValue(sampleProduct),
      findUniqueOrThrow: vi.fn().mockResolvedValue(sampleProduct),
      create: vi.fn().mockResolvedValue(sampleProduct),
      update: vi.fn().mockResolvedValue(sampleProduct)
    },
    inventory: {
      create: vi.fn().mockResolvedValue(sampleProduct.inventory),
      updateMany: vi.fn().mockResolvedValue({ count: 1 }),
      findUnique: vi.fn().mockResolvedValue(sampleProduct.inventory)
    },
    inventoryMovement: {
      create: vi.fn().mockResolvedValue({ id: 'mov-1' })
    },
    cart: {
      findUnique: vi.fn().mockResolvedValue(null),
      findFirst: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({ id: 'cart-1', sessionKey: 'guest', items: [] })
    },
    cartItem: {
      findMany: vi.fn().mockResolvedValue([]),
      findUnique: vi.fn().mockResolvedValue(null),
      create: vi.fn().mockResolvedValue({ id: 'ci-1' }),
      deleteMany: vi.fn().mockResolvedValue({ count: 0 })
    },
    customer: {
      findUnique: vi.fn().mockResolvedValue({ id: '66666666-6666-4666-8666-666666666666', phone: '098578910' }),
      create: vi.fn().mockResolvedValue({ id: '66666666-6666-4666-8666-666666666666', phone: '098578910' })
    },
    order: {
      create: vi.fn().mockImplementation(async ({ data }) => ({
        id: '88888888-8888-4888-8888-888888888888',
        orderNumber: data.orderNumber,
        customerName: data.customerName,
        phone: data.phone,
        deliveryAddress: data.deliveryAddress,
        locationLink: null,
        notes: null,
        status: 'PENDING',
        currency: data.currency,
        subtotalUsd: data.subtotalUsd,
        discountUsd: data.discountUsd,
        deliveryFeeUsd: data.deliveryFeeUsd,
        totalUsd: data.totalUsd,
        totalKhr: data.totalKhr,
        createdAt: new Date(),
        items: [
          {
            id: 'oi-1',
            productId: sampleProduct.id,
            sku: sampleProduct.sku,
            productNameKm: sampleProduct.nameKm,
            productNameEn: sampleProduct.nameEn,
            unitPriceUsd: 550,
            quantity: 1,
            lineTotalUsd: 550
          }
        ],
        payment: {
          method: data.payment.create.method,
          status: data.payment.create.status,
          reference: null,
          verifiedAt: null
        }
      }))
    },
    repairBooking: {
      create: vi.fn().mockResolvedValue(sampleRepair),
      findUnique: vi.fn().mockResolvedValue(sampleRepair),
      findUniqueOrThrow: vi.fn().mockResolvedValue({ ...sampleRepair, status: 'INSPECTION' }),
      update: vi.fn().mockResolvedValue({ ...sampleRepair, status: 'INSPECTION' })
    },
    repairUpdate: {
      create: vi.fn().mockResolvedValue({ id: 'ru-1' })
    },
    contactInquiry: {
      create: vi.fn().mockResolvedValue({
        id: 'inq-1',
        name: 'Sok',
        phone: '098578910',
        subject: 'E-Bike Question',
        message: 'Do you have 48V lithium battery?'
      })
    },
    notification: {
      create: vi.fn().mockResolvedValue({ id: 'n-1' })
    },
    auditLog: {
      create: vi.fn().mockResolvedValue({ id: 'al-1' })
    },
    review: {
      findMany: vi.fn().mockResolvedValue([])
    },
    coupon: {
      findUnique: vi.fn().mockResolvedValue(null)
    }
  };

  prismaMock.$transaction = vi.fn().mockImplementation(async (arg) => {
    if (typeof arg === 'function') return arg(prismaMock);
    return Promise.all(arg);
  });

  return { adminUser, sampleCategory, sampleProduct, sampleRepair, prismaMock };
});

vi.mock('../config/prisma.js', () => ({
  prisma: mocks.prismaMock
}));

import { createApp } from '../app.js';

describe('End-to-End Platform API Functional Workflows (Mocked DB)', () => {
  const app = createApp();

  beforeEach(() => {
    vi.clearAllMocks();
    (mocks.prismaMock.userSession as { findUnique: ReturnType<typeof vi.fn> }).findUnique.mockResolvedValue({
      id: 'sess-admin',
      userId: mocks.adminUser.id,
      expiresAt: new Date(Date.now() + 3600_000),
      user: mocks.adminUser
    });
  });

  it('serves official defaults and video URLs from GET /api/settings', async () => {
    const res = await request(app).get('/api/settings');
    expect(res.status).toBe(200);
    expect(res.body.data.businessName).toBe(OFFICIAL_BUSINESS_DEFAULTS.businessName);
    expect(res.body.data.phone).toBe('098578910');
    expect(res.body.data.ebikeVideoUrl).toBe('/videos/real-ebike-care.mp4');
    expect(res.body.data.repairVideoUrl).toBe('/videos/real-motor-repair.mp4');
  });

  it('lists and filters products, and lets Admin create a កង់អាគុយ product', async () => {
    const listRes = await request(app).get('/api/products?category=electric-bicycles');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(listRes.body.data[0].sku).toBe('VE-BIKE-001');

    const detailRes = await request(app).get('/api/products/vong-urban-ebike');
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.product.effectivePriceUsd).toBe(550);

    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/auth/csrf');
    const csrf = csrfRes.body.data.csrfToken as string;

    const createRes = await agent
      .post('/api/admin/products')
      .set('Cookie', `vong_session=valid-admin-token; vong_csrf=${csrf}`)
      .set('x-csrf-token', csrf)
      .send({
        sku: 'VE-BIKE-001',
        slug: 'vong-urban-ebike',
        nameKm: 'កង់អាគុយ VONG Urban',
        nameEn: 'VONG Urban E-Bike',
        categoryId: mocks.sampleCategory.id,
        regularPriceUsd: 590,
        salePriceUsd: 550,
        stockQuantity: 5,
        isFeatured: true,
        isPopular: true,
        isActive: true
      });
    expect(createRes.status).toBe(201);
    expect(createRes.body.data.sku).toBe('VE-BIKE-001');
  });

  it('processes server-validated cart add and COD checkout order', async () => {
    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/auth/csrf');
    const csrf = csrfRes.body.data.csrfToken as string;

    const addCartRes = await agent
      .post('/api/cart/items')
      .set('x-csrf-token', csrf)
      .send({ productId: mocks.sampleProduct.id, quantity: 1 });
    expect(addCartRes.status).toBe(200);

    const orderRes = await agent
      .post('/api/orders')
      .set('x-csrf-token', csrf)
      .send({
        customerName: 'Sok Dara',
        phone: '098578910',
        deliveryAddress: 'Phnom Penh',
        paymentMethod: 'COD',
        currency: 'USD',
        items: [{ productId: mocks.sampleProduct.id, quantity: 1 }]
      });

    expect(orderRes.status).toBe(201);
    expect(orderRes.body.data.order.orderNumber).toMatch(/^VE-ORD-/);
    expect(orderRes.body.data.order.totalUsd).toBe(550);
  });

  it('submits repair booking with valid JPEG, enforces phone verification on tracking, and allows Admin repair update', async () => {
    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/auth/csrf');
    const csrf = csrfRes.body.data.csrfToken as string;

    const validJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const bookRes = await agent
      .post('/api/repairs')
      .set('x-csrf-token', csrf)
      .field('customerName', 'Sok Dara')
      .field('phone', '098578910')
      .field('bicycleBrand', 'Tailg')
      .field('bicycleType', 'Standard E-Bike')
      .field('problemCategory', 'BATTERY_INSPECTION')
      .field('problemDescription', 'Battery drains very quickly')
      .field('preferredDate', '2026-12-10')
      .field('preferredTime', '09:00 - 11:00')
      .attach('photos', validJpg, { filename: 'ebike.jpg', contentType: 'image/jpeg' });

    expect(bookRes.status).toBe(201);
    expect(bookRes.body.data.bookingNumber).toBe(mocks.sampleRepair.bookingNumber);

    // Wrong phone must NOT expose repair record
    const wrongPhoneTrack = await agent.get(
      `/api/repairs/track?bookingNumber=${mocks.sampleRepair.bookingNumber}&phone=012000000`
    );
    expect(wrongPhoneTrack.status).toBe(404);

    // Matching phone succeeds
    const validTrack = await agent.get(
      `/api/repairs/track?bookingNumber=${mocks.sampleRepair.bookingNumber}&phone=098578910`
    );
    expect(validTrack.status).toBe(200);
    expect(validTrack.body.data.status).toBe('BOOKING_RECEIVED');

    // Admin updates repair status
    const adminUpdate = await agent
      .patch(`/api/admin/repairs/${mocks.sampleRepair.id}`)
      .set('Cookie', `vong_session=valid-admin-token; vong_csrf=${csrf}`)
      .set('x-csrf-token', csrf)
      .send({
        status: 'INSPECTION',
        estimatedCostUsd: 35,
        publicNoteEn: 'Battery cells under load test'
      });
    expect(adminUpdate.status).toBe(200);
    expect(adminUpdate.body.data.status).toBe('INSPECTION');
  });

  it('submits contact inquiry with CSRF token cleanly', async () => {
    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/auth/csrf');
    const csrf = csrfRes.body.data.csrfToken as string;

    const contactRes = await agent
      .post('/api/contact')
      .set('x-csrf-token', csrf)
      .send({
        name: 'Sok',
        phone: '098578910',
        subject: 'E-Bike Question',
        message: 'Do you have 48V lithium battery?'
      });
    expect(contactRes.status).toBe(201);
    expect(contactRes.body.data.submitted).toBe(true);
    expect(crypto.timingSafeEqual(Buffer.from('a'), Buffer.from('a'))).toBe(true);
  });
});
