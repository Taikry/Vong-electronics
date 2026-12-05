import { z } from 'zod';
import {
  ORDER_STATUSES,
  PAYMENT_METHODS,
  PAYMENT_STATUSES,
  REPAIR_CATEGORIES,
  REPAIR_STATUSES,
  STAFF_ROLES,
  SUPPORTED_CURRENCIES,
  SUPPORTED_LANGUAGES
} from './constants.js';

export const cambodiaPhoneSchema = z
  .string()
  .trim()
  .min(8, 'Phone number is too short')
  .max(20, 'Phone number is too long')
  .regex(/^[+0-9\s-]{8,20}$/, 'Invalid phone number format');

export function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, '');
}

export const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  email: z.string().trim().email().max(150).optional().or(z.literal('')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
});

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(150),
  password: z.string().min(1).max(128)
});

export const forgotPasswordSchema = z.object({
  identifier: z.string().trim().min(3).max(150)
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16).max(256),
  newPassword: z.string().min(8).max(128)
});

export const updateProfileSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  email: z.string().trim().email().max(150).optional().or(z.literal(''))
});

export const deliveryAddressSchema = z.object({
  label: z.string().trim().min(1).max(50),
  recipientName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  addressLine: z.string().trim().min(3).max(300),
  provinceOrCity: z.string().trim().max(100).optional(),
  locationUrl: z.string().trim().url().max(500).optional().or(z.literal('')),
  isDefault: z.boolean().optional()
});

export const productSpecSchema = z.object({
  specKeyKm: z.string().trim().min(1).max(100),
  specKeyEn: z.string().trim().min(1).max(100),
  specValueKm: z.string().trim().min(1).max(250),
  specValueEn: z.string().trim().min(1).max(250),
  sortOrder: z.number().int().min(0).default(0)
});

export const productUpsertSchema = z.object({
  sku: z.string().trim().min(2).max(64),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  nameKm: z.string().trim().min(1).max(200),
  nameEn: z.string().trim().min(1).max(200),
  shortDescKm: z.string().trim().max(500).optional().nullable(),
  shortDescEn: z.string().trim().max(500).optional().nullable(),
  descriptionKm: z.string().trim().max(8000).optional().nullable(),
  descriptionEn: z.string().trim().max(8000).optional().nullable(),
  categoryId: z.string().uuid(),
  brandId: z.string().uuid().optional().nullable(),
  regularPriceUsd: z.number().nonnegative().max(100000),
  salePriceUsd: z.number().nonnegative().max(100000).optional().nullable(),
  warrantyKm: z.string().trim().max(300).optional().nullable(),
  warrantyEn: z.string().trim().max(300).optional().nullable(),
  isFeatured: z.boolean().default(false),
  isPopular: z.boolean().default(false),
  isActive: z.boolean().default(true),
  stockQuantity: z.number().int().min(0).max(1000000).optional(),
  lowStockThreshold: z.number().int().min(0).max(10000).optional(),
  specifications: z.array(productSpecSchema).optional(),
  imageUrls: z
    .array(
      z.object({
        url: z.string().trim().min(1).max(1000),
        altKm: z.string().trim().max(200).optional().nullable(),
        altEn: z.string().trim().max(200).optional().nullable(),
        isPrimary: z.boolean().default(false)
      })
    )
    .optional()
});

export const cartItemMutationSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.number().int().min(1).max(99)
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  deliveryAddress: z.string().trim().min(3).max(400),
  locationLink: z.string().trim().url().max(500).optional().or(z.literal('')),
  notes: z.string().trim().max(1000).optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  couponCode: z.string().trim().max(50).optional(),
  currency: z.enum(SUPPORTED_CURRENCIES).default('USD'),
  paymentReference: z.string().trim().max(120).optional()
});

export const repairBookingCreateSchema = z.object({
  customerName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  bicycleBrand: z.string().trim().min(1).max(100),
  bicycleModel: z.string().trim().max(100).optional().default(''),
  bicycleType: z.string().trim().min(1).max(100),
  problemCategory: z.enum(REPAIR_CATEGORIES),
  problemDescription: z.string().trim().min(5).max(3000),
  preferredDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferredTime: z.string().trim().min(1).max(50),
  additionalNotes: z.string().trim().max(1000).optional()
});

export const repairTrackQuerySchema = z.object({
  bookingNumber: z.string().trim().min(4).max(40),
  phone: cambodiaPhoneSchema
});

export const adminOrderUpdateSchema = z.object({
  orderStatus: z.enum(ORDER_STATUSES).optional(),
  paymentStatus: z.enum(PAYMENT_STATUSES).optional(),
  paymentReference: z.string().trim().max(120).optional(),
  deliveryNote: z.string().trim().max(500).optional()
});

export const adminRepairUpdateSchema = z.object({
  status: z.enum(REPAIR_STATUSES).optional(),
  technicianId: z.string().uuid().nullable().optional(),
  inspectionNotes: z.string().trim().max(3000).optional(),
  estimatedCostUsd: z.number().nonnegative().max(100000).optional(),
  finalCostUsd: z.number().nonnegative().max(100000).optional(),
  publicNoteKm: z.string().trim().max(1000).optional(),
  publicNoteEn: z.string().trim().max(1000).optional(),
  partsUsed: z
    .array(
      z.object({
        productId: z.string().uuid().optional().nullable(),
        partName: z.string().trim().min(1).max(150),
        quantity: z.number().int().min(1).max(100),
        unitCostUsd: z.number().nonnegative().max(100000)
      })
    )
    .optional()
});

export const inventoryAdjustSchema = z.object({
  productId: z.string().uuid(),
  quantityDelta: z.number().int().refine((n) => n !== 0, 'Adjustment delta cannot be 0'),
  reason: z.string().trim().min(2).max(300)
});

export const businessSettingsUpdateSchema = z.object({
  businessName: z.string().trim().min(2).max(120),
  taglineKm: z.string().trim().min(2).max(300),
  taglineEn: z.string().trim().min(2).max(300),
  phone: cambodiaPhoneSchema,
  telegramUrl: z.string().trim().url().max(300),
  facebookUrl: z.string().trim().url().max(400),
  googleMapsUrl: z.string().trim().url().max(400),
  email: z.string().trim().email().max(150).nullable().optional().or(z.literal('')),
  streetAddressKm: z.string().trim().max(400).nullable().optional(),
  streetAddressEn: z.string().trim().max(400).nullable().optional(),
  businessHoursKm: z.string().trim().max(300).nullable().optional(),
  businessHoursEn: z.string().trim().max(300).nullable().optional(),
  logoUrl: z.string().trim().max(500).nullable().optional(),
  defaultLanguage: z.enum(SUPPORTED_LANGUAGES).default('km'),
  defaultCurrency: z.enum(SUPPORTED_CURRENCIES).default('USD'),
  exchangeRateKhr: z.number().int().min(1000).max(10000),
  defaultDeliveryFeeUsd: z.number().nonnegative().max(1000),
  warrantyPolicyKm: z.string().trim().max(5000).nullable().optional(),
  warrantyPolicyEn: z.string().trim().max(5000).nullable().optional(),
  abaAccountName: z.string().trim().max(120).nullable().optional(),
  abaAccountNumber: z.string().trim().max(60).nullable().optional(),
  bakongAccountId: z.string().trim().max(120).nullable().optional(),
  seoTitleKm: z.string().trim().max(150).nullable().optional(),
  seoTitleEn: z.string().trim().max(150).nullable().optional(),
  seoDescriptionKm: z.string().trim().max(300).nullable().optional(),
  seoDescriptionEn: z.string().trim().max(300).nullable().optional(),
  ebikeVideoUrl: z.string().trim().max(600).nullable().optional(),
  repairVideoUrl: z.string().trim().max(600).nullable().optional()
});

export const staffCreateSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  email: z.string().trim().email().max(150),
  password: z.string().min(8).max(128),
  role: z.enum(STAFF_ROLES),
  title: z.string().trim().max(100).optional(),
  isTechnician: z.boolean().default(false)
});

export const couponUpsertSchema = z.object({
  code: z.string().trim().min(2).max(40).toUpperCase(),
  discountType: z.enum(['PERCENT', 'FIXED_USD']),
  discountValue: z.number().positive().max(10000),
  minOrderUsd: z.number().nonnegative().default(0),
  maxUses: z.number().int().positive().nullable().optional(),
  isActive: z.boolean().default(true),
  expiresAt: z.string().datetime().nullable().optional()
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: cambodiaPhoneSchema,
  subject: z.string().trim().min(2).max(150),
  message: z.string().trim().min(5).max(3000)
});

export const reviewCreateSchema = z.object({
  productId: z.string().uuid().optional().nullable(),
  orderId: z.string().uuid().optional().nullable(),
  repairBookingId: z.string().uuid().optional().nullable(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(3).max(1500)
});
