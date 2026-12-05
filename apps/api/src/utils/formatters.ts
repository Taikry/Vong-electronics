import type { Prisma } from '@prisma/client';
import { OFFICIAL_BUSINESS_DEFAULTS, type BusinessSettingsPublicDTO, type OrderDTO, type ProductDTO, type RepairBookingDTO } from '@vong/shared';
import { getEnv } from '../config/env.js';

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    brand: true;
    images: true;
    specifications: true;
    inventory: true;
  };
}>;

export function toProductDTO(p: ProductWithRelations): ProductDTO {
  const regularPriceUsd = Number(p.regularPriceUsd);
  const salePriceUsd = p.salePriceUsd !== null ? Number(p.salePriceUsd) : null;
  const effectivePriceUsd =
    salePriceUsd !== null && salePriceUsd < regularPriceUsd ? salePriceUsd : regularPriceUsd;

  return {
    id: p.id,
    sku: p.sku,
    slug: p.slug,
    nameKm: p.nameKm,
    nameEn: p.nameEn,
    shortDescKm: p.shortDescKm,
    shortDescEn: p.shortDescEn,
    descriptionKm: p.descriptionKm,
    descriptionEn: p.descriptionEn,
    regularPriceUsd,
    salePriceUsd,
    effectivePriceUsd,
    warrantyKm: p.warrantyKm,
    warrantyEn: p.warrantyEn,
    isFeatured: p.isFeatured,
    isPopular: p.isPopular,
    isActive: p.isActive,
    category: {
      id: p.category.id,
      slug: p.category.slug,
      nameKm: p.category.nameKm,
      nameEn: p.category.nameEn
    },
    brand: p.brand
      ? {
          id: p.brand.id,
          slug: p.brand.slug,
          name: p.brand.name
        }
      : null,
    stockQuantity: p.inventory?.quantity ?? 0,
    lowStockThreshold: p.inventory?.lowStockThreshold ?? 3,
    images: p.images
      .slice()
      .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder)
      .map((img) => ({
        id: img.id,
        url: img.url,
        altKm: img.altKm,
        altEn: img.altEn,
        isPrimary: img.isPrimary
      })),
    specifications: p.specifications
      .slice()
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((s) => ({
        id: s.id,
        specKeyKm: s.specKeyKm,
        specKeyEn: s.specKeyEn,
        specValueKm: s.specValueKm,
        specValueEn: s.specValueEn,
        sortOrder: s.sortOrder
      }))
  };
}

export type OrderWithRelations = Prisma.OrderGetPayload<{
  include: {
    items: true;
    payment: true;
  };
}>;

export function toOrderDTO(o: OrderWithRelations): OrderDTO {
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    customerName: o.customerName,
    phone: o.phone,
    deliveryAddress: o.deliveryAddress,
    locationLink: o.locationLink,
    notes: o.notes,
    status: o.status,
    currency: (o.currency === 'KHR' ? 'KHR' : 'USD'),
    subtotalUsd: Number(o.subtotalUsd),
    discountUsd: Number(o.discountUsd),
    deliveryFeeUsd: Number(o.deliveryFeeUsd),
    totalUsd: Number(o.totalUsd),
    totalKhr: o.totalKhr,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      sku: item.sku,
      productNameKm: item.productNameKm,
      productNameEn: item.productNameEn,
      unitPriceUsd: Number(item.unitPriceUsd),
      quantity: item.quantity,
      lineTotalUsd: Number(item.lineTotalUsd)
    })),
    payment: o.payment
      ? {
          method: o.payment.method,
          status: o.payment.status,
          reference: o.payment.reference,
          verifiedAt: o.payment.verifiedAt ? o.payment.verifiedAt.toISOString() : null
        }
      : null
  };
}

export type RepairWithRelations = Prisma.RepairBookingGetPayload<{
  include: {
    technician: { include: { staff: { include: { user: true } } } };
    images: true;
    updates: true;
    parts: true;
  };
}>;

export function toRepairDTO(r: RepairWithRelations): RepairBookingDTO {
  return {
    id: r.id,
    bookingNumber: r.bookingNumber,
    customerName: r.customerName,
    phone: r.phone,
    bicycleBrand: r.bicycleBrand,
    bicycleModel: r.bicycleModel,
    bicycleType: r.bicycleType,
    problemCategory: r.problemCategory,
    problemDescription: r.problemDescription,
    preferredDate: r.preferredDate,
    preferredTime: r.preferredTime,
    additionalNotes: r.additionalNotes,
    status: r.status,
    inspectionNotes: r.inspectionNotes,
    estimatedCostUsd: r.estimatedCostUsd !== null ? Number(r.estimatedCostUsd) : null,
    finalCostUsd: r.finalCostUsd !== null ? Number(r.finalCostUsd) : null,
    completedAt: r.completedAt ? r.completedAt.toISOString() : null,
    createdAt: r.createdAt.toISOString(),
    technician: r.technician
      ? {
          id: r.technician.id,
          fullName: r.technician.staff.user.fullName
        }
      : null,
    images: r.images.map((img) => ({
      id: img.id,
      url: img.url,
      stage: img.stage
    })),
    updates: r.updates
      .slice()
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .map((u) => ({
        id: u.id,
        status: u.status,
        noteKm: u.noteKm,
        noteEn: u.noteEn,
        createdAt: u.createdAt.toISOString()
      })),
    parts: r.parts.map((part) => ({
      id: part.id,
      partName: part.partName,
      quantity: part.quantity,
      unitCostUsd: Number(part.unitCostUsd)
    }))
  };
}

export function toPublicSettingsDTO(
  row: Prisma.BusinessSettingGetPayload<Record<string, never>> | null
): BusinessSettingsPublicDTO {
  const env = getEnv();
  const khqrConfigured = Boolean(
    env.BAKONG_API_BASE_URL && env.BAKONG_API_TOKEN && env.BAKONG_MERCHANT_ID
  );

  if (!row) {
    return {
      businessName: OFFICIAL_BUSINESS_DEFAULTS.businessName,
      taglineKm: OFFICIAL_BUSINESS_DEFAULTS.taglineKm,
      taglineEn: OFFICIAL_BUSINESS_DEFAULTS.taglineEn,
      phone: OFFICIAL_BUSINESS_DEFAULTS.phone,
      telegramUrl: OFFICIAL_BUSINESS_DEFAULTS.telegramUrl,
      facebookUrl: OFFICIAL_BUSINESS_DEFAULTS.facebookUrl,
      googleMapsUrl: OFFICIAL_BUSINESS_DEFAULTS.googleMapsUrl,
      email: null,
      streetAddressKm: null,
      streetAddressEn: null,
      businessHoursKm: null,
      businessHoursEn: null,
      logoUrl: null,
      defaultLanguage: OFFICIAL_BUSINESS_DEFAULTS.defaultLanguage,
      defaultCurrency: OFFICIAL_BUSINESS_DEFAULTS.defaultCurrency,
      exchangeRateKhr: OFFICIAL_BUSINESS_DEFAULTS.exchangeRateKhr,
      defaultDeliveryFeeUsd: OFFICIAL_BUSINESS_DEFAULTS.defaultDeliveryFeeUsd,
      warrantyPolicyKm: null,
      warrantyPolicyEn: null,
      abaConfigured: false,
      abaAccountName: null,
      abaAccountNumber: null,
      khqrConfigured,
      bakongAccountId: null,
      seoTitleKm: null,
      seoTitleEn: null,
      seoDescriptionKm: null,
      seoDescriptionEn: null,
      ebikeVideoUrl: OFFICIAL_BUSINESS_DEFAULTS.ebikeVideoUrl,
      repairVideoUrl: OFFICIAL_BUSINESS_DEFAULTS.repairVideoUrl
    };
  }

  return {
    businessName: row.businessName,
    taglineKm: row.taglineKm,
    taglineEn: row.taglineEn,
    phone: row.phone,
    telegramUrl: row.telegramUrl,
    facebookUrl: row.facebookUrl,
    googleMapsUrl: row.googleMapsUrl,
    email: row.email,
    streetAddressKm: row.streetAddressKm,
    streetAddressEn: row.streetAddressEn,
    businessHoursKm: row.businessHoursKm,
    businessHoursEn: row.businessHoursEn,
    logoUrl: row.logoUrl,
    defaultLanguage: row.defaultLanguage === 'en' ? 'en' : 'km',
    defaultCurrency: row.defaultCurrency === 'KHR' ? 'KHR' : 'USD',
    exchangeRateKhr: row.exchangeRateKhr,
    defaultDeliveryFeeUsd: Number(row.defaultDeliveryFeeUsd),
    warrantyPolicyKm: row.warrantyPolicyKm,
    warrantyPolicyEn: row.warrantyPolicyEn,
    abaConfigured: Boolean(row.abaAccountName && row.abaAccountNumber),
    abaAccountName: row.abaAccountName,
    abaAccountNumber: row.abaAccountNumber,
    khqrConfigured,
    bakongAccountId: row.bakongAccountId,
    seoTitleKm: row.seoTitleKm,
    seoTitleEn: row.seoTitleEn,
    seoDescriptionKm: row.seoDescriptionKm,
    seoDescriptionEn: row.seoDescriptionEn,
    ebikeVideoUrl: row.ebikeVideoUrl ?? OFFICIAL_BUSINESS_DEFAULTS.ebikeVideoUrl,
    repairVideoUrl: row.repairVideoUrl ?? OFFICIAL_BUSINESS_DEFAULTS.repairVideoUrl
  };
}
