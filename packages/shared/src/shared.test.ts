import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PRODUCT_CATEGORIES,
  OFFICIAL_BUSINESS_DEFAULTS,
  REPAIR_CATEGORIES,
  ROLE_PERMISSION_MATRIX,
  checkoutSchema,
  normalizePhone,
  repairBookingCreateSchema
} from './index.js';

describe('@vong/shared contracts', () => {
  it('keeps official VONG ELECTRONICS contact information intact', () => {
    expect(OFFICIAL_BUSINESS_DEFAULTS.phone).toBe('098578910');
    expect(OFFICIAL_BUSINESS_DEFAULTS.telegramUrl).toBe('https://t.me/kreusna4015');
    expect(OFFICIAL_BUSINESS_DEFAULTS.defaultLanguage).toBe('km');
  });

  it('defines all 13 repair categories and 6 root product categories', () => {
    expect(REPAIR_CATEGORIES).toHaveLength(13);
    expect(DEFAULT_PRODUCT_CATEGORIES).toHaveLength(6);
  });

  it('validates checkout and normalizes Cambodian phone numbers', () => {
    expect(normalizePhone('098 578-910')).toBe('098578910');
    const parsed = checkoutSchema.safeParse({
      customerName: 'Sok Dara',
      phone: '098578910',
      deliveryAddress: 'Phnom Penh',
      paymentMethod: 'COD',
      currency: 'USD'
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects invalid repair booking inputs and verifies RBAC matrix isolation', () => {
    const invalidRepair = repairBookingCreateSchema.safeParse({
      customerName: 'A',
      phone: '123',
      bicycleBrand: '',
      bicycleType: 'E-bike',
      problemCategory: 'MOTOR_REPAIR',
      problemDescription: 'no',
      preferredDate: 'invalid',
      preferredTime: ''
    });
    expect(invalidRepair.success).toBe(false);
    expect(ROLE_PERMISSION_MATRIX.REPAIR_TECHNICIAN).not.toContain('staff:manage');
    expect(ROLE_PERMISSION_MATRIX.SALES_STAFF).not.toContain('settings:manage');
    expect(ROLE_PERMISSION_MATRIX.ADMINISTRATOR).toContain('audit:view');
  });
});
