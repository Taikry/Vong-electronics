export const BRAND_TOKENS = {
  primary: '#10B981',
  secondary: '#064E3B',
  accent: '#34D399',
  background: '#050B08',
  surface: '#101A15',
  card: '#14221B',
  text: '#FFFFFF',
  muted: '#A7B5AC'
} as const;

export const OFFICIAL_BUSINESS_DEFAULTS = {
  businessName: 'VONG ELECTRONICS',
  taglineKm: 'ហាងលក់កង់អាគុយ និងជួសជុលកង់អាគុយគ្រប់ប្រភេទ។',
  taglineEn: 'Your Trusted Electric Bicycle Sales & Repair Center.',
  phone: '098578910',
  telegramUrl: 'https://t.me/kreusna4015',
  facebookUrl: 'https://www.facebook.com/share/1dkvNYbxwT/?mibextid=wwXIfr',
  googleMapsUrl: 'https://maps.app.goo.gl/maEm3ShJ6N5FoB4f6?g_st=ic',
  defaultLanguage: 'km',
  defaultCurrency: 'USD',
  exchangeRateKhr: 4100,
  defaultDeliveryFeeUsd: 0,
  ebikeVideoUrl: '/videos/real-ebike-care.mp4',
  repairVideoUrl: '/videos/real-motor-repair.mp4'
} as const;

export const SUPPORTED_LANGUAGES = ['km', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const SUPPORTED_CURRENCIES = ['USD', 'KHR'] as const;
export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export const PAYMENT_METHODS = ['COD', 'PAY_AT_STORE', 'ABA_TRANSFER', 'KHQR_BAKONG'] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const PAYMENT_STATUSES = ['PENDING', 'AWAITING_VERIFICATION', 'PAID', 'FAILED', 'REFUNDED'] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const ORDER_STATUSES = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'COMPLETED', 'CANCELLED'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const REPAIR_CATEGORIES = [
  'BATTERY_INSPECTION',
  'BATTERY_REPLACEMENT',
  'BATTERY_CHARGING',
  'MOTOR_REPAIR',
  'CONTROLLER_REPAIR',
  'CHARGER_REPAIR',
  'ELECTRICAL_WIRING',
  'BRAKE_REPAIR',
  'TIRE_REPLACEMENT',
  'DISPLAY_PANEL_REPAIR',
  'THROTTLE_REPAIR',
  'FULL_MAINTENANCE',
  'OTHER'
] as const;
export type RepairCategory = (typeof REPAIR_CATEGORIES)[number];

export const REPAIR_STATUSES = [
  'BOOKING_RECEIVED',
  'INSPECTION',
  'WAITING_FOR_PARTS',
  'REPAIRING',
  'TESTING',
  'READY_FOR_PICKUP',
  'COMPLETED',
  'CANCELLED'
] as const;
export type RepairStatus = (typeof REPAIR_STATUSES)[number];

export const STAFF_ROLES = ['ADMINISTRATOR', 'MANAGER', 'SALES_STAFF', 'REPAIR_TECHNICIAN'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const ALL_PERMISSIONS = [
  'dashboard:view',
  'products:read',
  'products:write',
  'inventory:read',
  'inventory:write',
  'orders:read',
  'orders:write',
  'payments:verify',
  'repairs:read',
  'repairs:write',
  'customers:read',
  'customers:write',
  'staff:manage',
  'reports:view',
  'settings:manage',
  'audit:view',
  'reviews:moderate',
  'coupons:manage'
] as const;
export type PermissionCode = (typeof ALL_PERMISSIONS)[number];

export const ROLE_PERMISSION_MATRIX: Record<StaffRole, readonly PermissionCode[]> = {
  ADMINISTRATOR: ALL_PERMISSIONS,
  MANAGER: [
    'dashboard:view',
    'products:read',
    'products:write',
    'inventory:read',
    'inventory:write',
    'orders:read',
    'orders:write',
    'payments:verify',
    'repairs:read',
    'repairs:write',
    'customers:read',
    'customers:write',
    'reports:view',
    'reviews:moderate',
    'coupons:manage'
  ],
  SALES_STAFF: [
    'dashboard:view',
    'products:read',
    'inventory:read',
    'orders:read',
    'orders:write',
    'customers:read',
    'repairs:read'
  ],
  REPAIR_TECHNICIAN: [
    'dashboard:view',
    'products:read',
    'inventory:read',
    'repairs:read',
    'repairs:write'
  ]
};

export interface CategorySeedItem {
  slug: string;
  nameKm: string;
  nameEn: string;
  sortOrder: number;
  children?: Array<{ slug: string; nameKm: string; nameEn: string; sortOrder: number }>;
}

export const DEFAULT_PRODUCT_CATEGORIES: readonly CategorySeedItem[] = [
  {
    slug: 'electric-bicycles',
    nameKm: 'កង់អាគុយ',
    nameEn: 'Electric Bicycles',
    sortOrder: 1,
    children: [
      { slug: 'standard-electric-bicycles', nameKm: 'កង់អាគុយស្តង់ដារ', nameEn: 'Standard Electric Bicycles', sortOrder: 1 },
      { slug: 'folding-electric-bicycles', nameKm: 'កង់អាគុយបត់បាន', nameEn: 'Folding Electric Bicycles', sortOrder: 2 },
      { slug: 'electric-scooters', nameKm: 'ម៉ូតូកង់អាគុយ / ស្គូតឺ', nameEn: 'Electric Scooters', sortOrder: 3 },
      { slug: 'city-electric-bicycles', nameKm: 'កង់អាគុយជិះក្នុងក្រុង', nameEn: 'City Electric Bicycles', sortOrder: 4 },
      { slug: 'other-electric-bicycles', nameKm: 'ម៉ូដែលកង់អាគុយផ្សេងទៀត', nameEn: 'Other Electric Bicycle Models', sortOrder: 5 }
    ]
  },
  {
    slug: 'batteries',
    nameKm: 'អាគុយ',
    nameEn: 'Batteries',
    sortOrder: 2,
    children: [
      { slug: 'lithium-batteries', nameKm: 'អាគុយលីចូម (Lithium)', nameEn: 'Lithium Batteries', sortOrder: 1 },
      { slug: 'lead-acid-batteries', nameKm: 'អាគុយស្ងួត (Lead-Acid)', nameEn: 'Lead-Acid Batteries', sortOrder: 2 },
      { slug: 'replacement-batteries', nameKm: 'អាគុយប្តូរជំនួស', nameEn: 'Replacement Batteries', sortOrder: 3 },
      { slug: 'battery-accessories', nameKm: 'សម្ភារៈអាគុយ', nameEn: 'Battery Accessories', sortOrder: 4 }
    ]
  },
  {
    slug: 'motors-electronics',
    nameKm: 'ម៉ូទ័រ និងគ្រឿងអេឡិចត្រូនិច',
    nameEn: 'Motors & Electronics',
    sortOrder: 3,
    children: [
      { slug: 'electric-motors', nameKm: 'ម៉ូទ័រកង់អាគុយ', nameEn: 'Electric Motors', sortOrder: 1 },
      { slug: 'controllers', nameKm: 'ដុំភ្លើង / Controller', nameEn: 'Controllers', sortOrder: 2 },
      { slug: 'display-panels', nameKm: 'កុងទ័រ / អេក្រង់បង្ហាញ', nameEn: 'Display Panels', sortOrder: 3 },
      { slug: 'throttles', nameKm: 'ដៃហ្គែរ / Throttle', nameEn: 'Throttles', sortOrder: 4 },
      { slug: 'electrical-wiring', nameKm: 'ប្រព័ន្ធខ្សែភ្លើង', nameEn: 'Electrical Wiring', sortOrder: 5 }
    ]
  },
  {
    slug: 'chargers',
    nameKm: 'ឆ្នាំងសាក',
    nameEn: 'Chargers',
    sortOrder: 4,
    children: [
      { slug: 'battery-chargers', nameKm: 'ឆ្នាំងសាកអាគុយ', nameEn: 'Battery Chargers', sortOrder: 1 },
      { slug: 'charging-cables', nameKm: 'ខ្សែសាកភ្លើង', nameEn: 'Charging Cables', sortOrder: 2 },
      { slug: 'charging-accessories', nameKm: 'គ្រឿងបន្ទាប់បន្សំសាកភ្លើង', nameEn: 'Charging Accessories', sortOrder: 3 }
    ]
  },
  {
    slug: 'spare-parts',
    nameKm: 'គ្រឿងបន្លាស់',
    nameEn: 'Spare Parts',
    sortOrder: 5,
    children: [
      { slug: 'tires', nameKm: 'សំបកកង់', nameEn: 'Tires', sortOrder: 1 },
      { slug: 'tubes', nameKm: 'ពោះវៀនកង់', nameEn: 'Tubes', sortOrder: 2 },
      { slug: 'brake-systems', nameKm: 'ប្រព័ន្ធហ្វ្រាំង', nameEn: 'Brake Systems', sortOrder: 3 },
      { slug: 'lights', nameKm: 'អំពូលភ្លើង', nameEn: 'Lights', sortOrder: 4 },
      { slug: 'seats', nameKm: 'កែបកង់', nameEn: 'Seats', sortOrder: 5 },
      { slug: 'pedals', nameKm: 'ឈ្នាន់', nameEn: 'Pedals', sortOrder: 6 },
      { slug: 'chains', nameKm: 'ច្រវាក់', nameEn: 'Chains', sortOrder: 7 },
      { slug: 'switches', nameKm: 'កុងតាក់ភ្លើង', nameEn: 'Switches', sortOrder: 8 }
    ]
  },
  {
    slug: 'accessories',
    nameKm: 'គ្រឿងលម្អ និងសម្ភារៈបន្ថែម',
    nameEn: 'Accessories',
    sortOrder: 6,
    children: [
      { slug: 'helmets', nameKm: 'មួកសុវត្ថិភាព', nameEn: 'Helmets', sortOrder: 1 },
      { slug: 'locks', nameKm: 'សោរចាក់កង់', nameEn: 'Locks', sortOrder: 2 },
      { slug: 'mirrors', nameKm: 'កញ្ចក់មើលក្រោយ', nameEn: 'Mirrors', sortOrder: 3 },
      { slug: 'storage-baskets', nameKm: 'កន្ត្រកដាក់ឥវ៉ាន់', nameEn: 'Storage Baskets', sortOrder: 4 },
      { slug: 'other-accessories', nameKm: 'គ្រឿងបន្ថែមផ្សេងទៀត', nameEn: 'Other Accessories', sortOrder: 5 }
    ]
  }
];
