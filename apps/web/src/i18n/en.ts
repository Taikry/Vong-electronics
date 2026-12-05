import type { TranslationDictionary } from './km';

export const enDictionary: TranslationDictionary = {
  nav: {
    home: 'Home',
    products: 'Products',
    electricBicycles: 'Electric Bicycles',
    batteries: 'Batteries',
    spareParts: 'Spare Parts',
    accessories: 'Accessories',
    repairServices: 'Repair Services',
    repairTrack: 'Track Repair',
    about: 'About Us',
    contact: 'Contact Us',
    faq: 'FAQ',
    cart: 'Cart',
    account: 'Account',
    login: 'Login',
    orders: 'Order History',
    admin: 'Admin Panel',
    searchPlaceholder: 'Search electric bicycles, batteries, spare parts...'
  },
  hero: {
    badge: 'Cambodia Electric Bicycle Sales & Service Center',
    titleKm: 'ហាងលក់ និងជួសជុលកង់អាគុយគ្រប់ប្រភេទ',
    titleEn: 'PREMIUM ELECTRIC BIKES & PROFESSIONAL REPAIR SERVICES',
    subtitle: 'Quality, service, and customer trust are our highest priorities.',
    ctaShop: 'Browse Products',
    ctaBookRepair: 'Book Repair Service',
    ctaTrackRepair: 'Track Repair'
  },
  buttons: {
    buyNow: 'Buy Now',
    addToCart: 'Add to Cart',
    bookRepair: 'Book Repair Service',
    contactUs: 'Contact Us',
    checkStatus: 'Check Status',
    placeOrder: 'Place Order',
    save: 'Save',
    cancel: 'Cancel',
    viewAll: 'View All',
    callNow: 'Call Store',
    telegram: 'Telegram',
    facebook: 'Facebook',
    maps: 'Google Maps',
    printReceipt: 'Print Receipt',
    logout: 'Sign Out'
  },
  home: {
    featuredTitle: 'Featured Electric Bicycles',
    featuredSubtitle: 'Explore high-reliability electric bicycles for daily urban mobility in Cambodia',
    popularTitle: 'Popular Products',
    batteriesTitle: 'Batteries, Chargers & Accessories',
    repairsTitle: 'Professional Electric Bicycle Repair',
    repairsSubtitle: 'Dedicated diagnostics and repair for batteries, motors, controllers, displays, and wiring',
    whyChooseTitle: 'Why Choose VONG ELECTRONICS',
    whyChooseItems: [
      {
        title: 'Authentic Parts & Honest Specs',
        desc: 'Genuine batteries, controllers, chargers, and spare parts with transparent, unexaggerated specifications.'
      },
      {
        title: 'Specialized E-Bike Technicians',
        desc: 'Dedicated diagnostics for lithium/lead-acid batteries, hub motors, controllers, and electrical harnesses.'
      },
      {
        title: 'Real-Time Online Repair Tracking',
        desc: 'Check inspection status, technician notes, replaced parts, and repair cost anytime using your booking code.'
      },
      {
        title: 'Direct Cambodia Support',
        desc: 'Fast assistance via phone (098578910), Telegram, Facebook, and direct store visit via Google Maps.'
      }
    ],
    howRepairWorksTitle: 'How Repair Booking Works',
    howRepairSteps: [
      { step: '01', title: 'Submit Booking & Photos', desc: 'Enter your e-bike brand, issue category, photos, and preferred appointment time.' },
      { step: '02', title: 'Receive Booking Reference', desc: 'Get an instant unique booking number to verify and follow your repair online.' },
      { step: '03', title: 'Inspection & Repair Updates', desc: 'Our technicians inspect, update progress, log replaced parts, and notify you when ready.' }
    ],
    reviewsTitle: 'Verified Customer Reviews',
    reviewsEmpty: 'No verified reviews published yet. Only reviews linked to completed orders or repairs are displayed.',
    faqTitle: 'Frequently Asked Questions',
    videosTitle: 'Real Workshop & Product Videos',
    videosSubtitle: 'Watch real footage directly from VONG ELECTRONICS — electric bike care, battery upgrades & motor repair',
    ebikeVideoTitle: 'Electric Bike Care & Maintenance (#កង់អាគុយ)',
    ebikeVideoDesc: 'Prevent rust and extend frame & electrical lifespan with proper cleaning and care.',
    repairVideoTitle: 'Electric Motor Repair (Fixing Stuttering Motor)',
    repairVideoDesc: 'Real workshop diagnostics and repair for jerky or stuttering electric bicycle hub motors.'
  },
  shop: {
    allProducts: 'All Products',
    filterCategory: 'Category',
    filterBrand: 'Brand',
    allBrands: 'All Brands',
    minPrice: 'Min Price ($)',
    maxPrice: 'Max Price ($)',
    sortLabel: 'Sort By',
    sortNewest: 'Newest',
    sortPriceAsc: 'Price: Low to High',
    sortPriceDesc: 'Price: High to Low',
    sortPopular: 'Popular',
    inStock: 'In Stock',
    outOfStock: 'Out of Stock',
    lowStock: 'Low Stock',
    noProductsTitle: 'No Products Listed Yet',
    noProductsDesc: 'Store administrators can add real products, pricing, images, and technical specifications from the Admin Dashboard.',
    specifications: 'Technical Specifications',
    noSpecs: 'No technical specifications have been configured for this item yet.',
    warranty: 'Warranty Information',
    relatedProducts: 'Related Products',
    sku: 'SKU',
    contactForPrice: 'Contact for Price',
    inquireToOrder: 'Please call 098578910 or message us on Telegram for pricing and availability.',
    quickView: 'Quick View',
    viewDetails: 'Full Details',
    photosCount: 'photos'
  },
  repairCategories: {
    BATTERY_INSPECTION: 'Battery Inspection',
    BATTERY_REPLACEMENT: 'Battery Replacement',
    BATTERY_CHARGING: 'Battery Charging Problems',
    MOTOR_REPAIR: 'Motor Repair',
    CONTROLLER_REPAIR: 'Controller Repair',
    CHARGER_REPAIR: 'Charger Repair',
    ELECTRICAL_WIRING: 'Electrical Wiring',
    BRAKE_REPAIR: 'Brake Repair',
    TIRE_REPLACEMENT: 'Tire Replacement',
    DISPLAY_PANEL_REPAIR: 'Display Panel Repair',
    THROTTLE_REPAIR: 'Throttle Repair',
    FULL_MAINTENANCE: 'Full Electric Bicycle Maintenance',
    OTHER: 'Other Repair Services'
  },
  repairStatuses: {
    BOOKING_RECEIVED: 'Booking Received',
    INSPECTION: 'Inspection',
    WAITING_FOR_PARTS: 'Waiting for Parts',
    REPAIRING: 'Repairing',
    TESTING: 'Testing',
    READY_FOR_PICKUP: 'Ready for Pickup',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled'
  },
  orderStatuses: {
    PENDING: 'Pending',
    CONFIRMED: 'Confirmed',
    PROCESSING: 'Processing',
    SHIPPED: 'Shipped',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled'
  },
  paymentMethods: {
    COD: 'Cash on Delivery',
    PAY_AT_STORE: 'Pay at Store',
    ABA_TRANSFER: 'ABA Bank Transfer',
    KHQR_BAKONG: 'KHQR / Bakong'
  },
  paymentStatuses: {
    PENDING: 'Pending',
    AWAITING_VERIFICATION: 'Awaiting Verification',
    PAID: 'Paid',
    FAILED: 'Failed',
    REFUNDED: 'Refunded'
  },
  common: {
    loading: 'Loading...',
    errorGeneric: 'Unable to load data right now. Please try again.',
    retry: 'Retry',
    confirm: 'Confirm',
    close: 'Close',
    khmer: 'ខ្មែរ',
    english: 'English'
  }
};
