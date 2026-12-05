import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../app.js';
import { resetEnvCacheForTest } from '../config/env.js';
import { requireStaff } from '../middleware/auth.js';
import { requirePermission } from '../middleware/rbac.js';
import { hashPassword, hashToken, verifyPassword } from '../services/auth.service.js';
import { initializePaymentSession, verifyWebhookSignature } from '../services/payment.service.js';
import { calculateOrderPricing, convertUsdToKhr } from '../services/pricing.service.js';
import { detectImageMagicBytes } from '../services/storage.service.js';

function getCookiesAndCsrf(agent: ReturnType<typeof request.agent>) {
  return agent.get('/api/auth/csrf').then((res) => {
    const token = res.body?.data?.csrfToken as string;
    return token;
  });
}

describe('Pricing, Payment & Upload Security Services', () => {
  it('computes server-side pricing with sale price priority, coupons, delivery, and KHR rounding', () => {
    const pricing = calculateOrderPricing({
      items: [
        { productId: 'p1', regularPriceUsd: 500, salePriceUsd: 450, quantity: 1 },
        { productId: 'p2', regularPriceUsd: 25, salePriceUsd: null, quantity: 2 }
      ],
      deliveryFeeUsd: 5,
      exchangeRateKhr: 4100,
      coupon: {
        code: 'VONG10',
        discountType: 'PERCENT',
        discountValue: 10,
        minOrderUsd: 100
      }
    });

    expect(pricing.subtotalUsd).toBe(500);
    expect(pricing.discountUsd).toBe(50);
    expect(pricing.deliveryFeeUsd).toBe(5);
    expect(pricing.totalUsd).toBe(455);
    expect(pricing.totalKhr).toBe(convertUsdToKhr(455, 4100));
    expect(pricing.totalKhr % 100).toBe(0);
  });

  it('validates authentic image magic bytes and rejects spoofed/executable files', () => {
    const validJpg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const validPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    const validWebp = Buffer.concat([
      Buffer.from('RIFF'),
      Buffer.from([0, 0, 0, 0]),
      Buffer.from('WEBP')
    ]);
    const spoofedSvg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');

    expect(detectImageMagicBytes(validJpg)).toBe('jpg');
    expect(detectImageMagicBytes(validPng)).toBe('png');
    expect(detectImageMagicBytes(validWebp)).toBe('webp');
    expect(detectImageMagicBytes(spoofedSvg)).toBeNull();
  });

  it('never simulates paid status for ABA or unconfigured KHQR transfers', async () => {
    const aba = await initializePaymentSession({
      orderNumber: 'VE-ORD-TEST-1',
      method: 'ABA_TRANSFER',
      amountUsd: 100,
      amountKhr: 410000,
      currency: 'USD',
      paymentReference: 'ABA-REF-123'
    });
    expect(aba.status).toBe('AWAITING_VERIFICATION');

    const khqr = await initializePaymentSession({
      orderNumber: 'VE-ORD-TEST-2',
      method: 'KHQR_BAKONG',
      amountUsd: 100,
      amountKhr: 410000,
      currency: 'KHR'
    });
    expect(khqr.status).toBe('AWAITING_VERIFICATION');
    expect(khqr.integrationConfigured).toBe(false);
  });

  it('verifies Bakong webhook HMAC signatures and rejects forged payloads', () => {
    process.env.BAKONG_WEBHOOK_SECRET = 'test-webhook-secret-minimum-length';
    resetEnvCacheForTest();
    const body = JSON.stringify({ orderNumber: 'VE-ORD-1', providerTxnId: 'TXN1', status: 'PAID' });
    const sig = crypto.createHmac('sha256', process.env.BAKONG_WEBHOOK_SECRET).update(body).digest('hex');

    expect(verifyWebhookSignature(body, sig)).toBe(true);
    expect(verifyWebhookSignature(body, 'forged-signature')).toBe(false);
    delete process.env.BAKONG_WEBHOOK_SECRET;
    resetEnvCacheForTest();
  });

  it('hashes passwords securely and verifies HMAC token hashing', async () => {
    const hash = await hashPassword('StrongPass!2026');
    expect(hash).not.toBe('StrongPass!2026');
    expect(await verifyPassword('StrongPass!2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
    expect(hashToken('raw-token')).not.toBe('raw-token');
  });
});

describe('RBAC Middleware Enforcement', () => {
  const invokeMiddleware = (
    mw: (req: Request, res: Response, next: NextFunction) => void,
    user?: Request['user']
  ) =>
    new Promise<unknown>((resolve) => {
      const req = { user } as Request;
      const res = {} as Response;
      mw(req, res, (err?: unknown) => resolve(err ?? 'NEXT'));
    });

  it('blocks customers from staff endpoints and restricts technician permissions', async () => {
    const customerErr = await invokeMiddleware(requireStaff, {
      userId: 'u1',
      fullName: 'Cust',
      phone: '098578910',
      email: null,
      userType: 'CUSTOMER',
      customerId: 'c1',
      staffId: null,
      roles: [],
      permissions: [],
      sessionId: 's1'
    });
    expect(customerErr).toBeInstanceOf(Error);

    const techAllowed = await invokeMiddleware(requirePermission('repairs:write'), {
      userId: 'u2',
      fullName: 'Tech',
      phone: '098578911',
      email: 'tech@vong.local',
      userType: 'STAFF',
      customerId: null,
      staffId: 'st1',
      roles: ['REPAIR_TECHNICIAN'],
      permissions: ['dashboard:view', 'repairs:read', 'repairs:write'],
      sessionId: 's2'
    });
    expect(techAllowed).toBe('NEXT');

    const techBlockedSettings = await invokeMiddleware(requirePermission('settings:manage'), {
      userId: 'u2',
      fullName: 'Tech',
      phone: '098578911',
      email: 'tech@vong.local',
      userType: 'STAFF',
      customerId: null,
      staffId: 'st1',
      roles: ['REPAIR_TECHNICIAN'],
      permissions: ['dashboard:view', 'repairs:read', 'repairs:write'],
      sessionId: 's2'
    });
    expect(techBlockedSettings).toBeInstanceOf(Error);
  });
});

describe('HTTP API Security, CSRF, Upload & Route Isolation (Supertest)', () => {
  const app = createApp();

  it('serves health check and dynamic robots.txt', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.data.status).toBe('ok');

    const robots = await request(app).get('/robots.txt');
    expect(robots.status).toBe(200);
    expect(robots.text).toContain('Disallow: /admin');
  });

  it('enforces CSRF tokens on state-changing requests', async () => {
    const resNoCsrf = await request(app).post('/api/contact').send({
      name: 'Test User',
      phone: '098578910',
      subject: 'Question',
      message: 'Testing CSRF protection'
    });
    expect(resNoCsrf.status).toBe(403);
    expect(resNoCsrf.body.error.code).toBe('CSRF_TOKEN_MISSING');
  });

  it('blocks unauthorized access to all protected admin and customer routes', async () => {
    const agent = request.agent(app);
    const csrf = await getCookiesAndCsrf(agent);

    const adminChecks = await Promise.all([
      agent.get('/api/admin/dashboard'),
      agent.get('/api/admin/audit-logs'),
      agent.get('/api/inventory'),
      agent.get('/api/reports/overview'),
      agent.get('/api/customers/me'),
      agent.get('/api/orders/my'),
      agent.get('/api/repairs/my'),
      agent.put('/api/settings').set('x-csrf-token', csrf).send({ businessName: 'Hack' }),
      agent.post('/api/admin/products').set('x-csrf-token', csrf).send({ sku: 'X' })
    ]);

    for (const r of adminChecks) {
      expect(r.status).toBe(401);
    }
  });

  it('rejects invalid input payloads and spoofed image uploads on repair booking', async () => {
    const agent = request.agent(app);
    const csrf = await getCookiesAndCsrf(agent);

    const invalidTrack = await agent.get('/api/repairs/track?bookingNumber=AB');
    expect(invalidTrack.status).toBe(400);
    expect(invalidTrack.body.error.code).toBe('VALIDATION_ERROR');

    const spoofedUpload = await agent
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
      .attach('photos', Buffer.from('not-a-real-jpeg-binary-payload'), {
        filename: 'exploit.jpg',
        contentType: 'image/jpeg'
      });

    expect(spoofedUpload.status).toBe(400);
    expect(spoofedUpload.body.error.code).toBe('INVALID_IMAGE_CONTENT');
  });
});
