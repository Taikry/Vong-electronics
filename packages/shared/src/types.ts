import type {
  Currency,
  Language,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PermissionCode,
  RepairCategory,
  RepairStatus,
  StaffRole
} from './constants.js';

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface AuthUserDTO {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  userType: 'CUSTOMER' | 'STAFF';
  roles: StaffRole[];
  permissions: PermissionCode[];
}

export interface BusinessSettingsPublicDTO {
  businessName: string;
  taglineKm: string;
  taglineEn: string;
  phone: string;
  telegramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  email: string | null;
  streetAddressKm: string | null;
  streetAddressEn: string | null;
  businessHoursKm: string | null;
  businessHoursEn: string | null;
  logoUrl: string | null;
  defaultLanguage: Language;
  defaultCurrency: Currency;
  exchangeRateKhr: number;
  defaultDeliveryFeeUsd: number;
  warrantyPolicyKm: string | null;
  warrantyPolicyEn: string | null;
  abaConfigured: boolean;
  abaAccountName: string | null;
  abaAccountNumber: string | null;
  khqrConfigured: boolean;
  bakongAccountId: string | null;
  seoTitleKm: string | null;
  seoTitleEn: string | null;
  seoDescriptionKm: string | null;
  seoDescriptionEn: string | null;
  ebikeVideoUrl: string | null;
  repairVideoUrl: string | null;
}

export interface CategoryDTO {
  id: string;
  slug: string;
  nameKm: string;
  nameEn: string;
  parentId: string | null;
  sortOrder: number;
  children?: CategoryDTO[];
}

export interface BrandDTO {
  id: string;
  slug: string;
  name: string;
}

export interface ProductSpecDTO {
  id: string;
  specKeyKm: string;
  specKeyEn: string;
  specValueKm: string;
  specValueEn: string;
  sortOrder: number;
}

export interface ProductImageDTO {
  id: string;
  url: string;
  altKm: string | null;
  altEn: string | null;
  isPrimary: boolean;
}

export interface ProductDTO {
  id: string;
  sku: string;
  slug: string;
  nameKm: string;
  nameEn: string;
  shortDescKm: string | null;
  shortDescEn: string | null;
  descriptionKm: string | null;
  descriptionEn: string | null;
  regularPriceUsd: number;
  salePriceUsd: number | null;
  effectivePriceUsd: number;
  warrantyKm: string | null;
  warrantyEn: string | null;
  isFeatured: boolean;
  isPopular: boolean;
  isActive: boolean;
  category: { id: string; slug: string; nameKm: string; nameEn: string };
  brand: { id: string; slug: string; name: string } | null;
  stockQuantity: number;
  lowStockThreshold: number;
  images: ProductImageDTO[];
  specifications: ProductSpecDTO[];
}

export interface CartItemDTO {
  id: string;
  productId: string;
  slug: string;
  sku: string;
  nameKm: string;
  nameEn: string;
  unitPriceUsd: number;
  quantity: number;
  stockQuantity: number;
  imageUrl: string | null;
  lineTotalUsd: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  deliveryAddress: string;
  locationLink: string | null;
  notes: string | null;
  status: OrderStatus;
  currency: Currency;
  subtotalUsd: number;
  discountUsd: number;
  deliveryFeeUsd: number;
  totalUsd: number;
  totalKhr: number;
  createdAt: string;
  items: Array<{
    id: string;
    productId: string;
    sku: string;
    productNameKm: string;
    productNameEn: string;
    unitPriceUsd: number;
    quantity: number;
    lineTotalUsd: number;
  }>;
  payment: {
    method: PaymentMethod;
    status: PaymentStatus;
    reference: string | null;
    verifiedAt: string | null;
  } | null;
}

export interface RepairBookingDTO {
  id: string;
  bookingNumber: string;
  customerName: string;
  phone: string;
  bicycleBrand: string;
  bicycleModel: string;
  bicycleType: string;
  problemCategory: RepairCategory;
  problemDescription: string;
  preferredDate: string;
  preferredTime: string;
  additionalNotes: string | null;
  status: RepairStatus;
  inspectionNotes: string | null;
  estimatedCostUsd: number | null;
  finalCostUsd: number | null;
  completedAt: string | null;
  createdAt: string;
  technician: { id: string; fullName: string } | null;
  images: Array<{ id: string; url: string; stage: 'CUSTOMER_SUBMISSION' | 'TECHNICIAN_REPORT' }>;
  updates: Array<{
    id: string;
    status: RepairStatus;
    noteKm: string | null;
    noteEn: string | null;
    createdAt: string;
  }>;
  parts: Array<{
    id: string;
    partName: string;
    quantity: number;
    unitCostUsd: number;
  }>;
}
