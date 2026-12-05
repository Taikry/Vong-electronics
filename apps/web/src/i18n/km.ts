import type { RepairCategory, RepairStatus, OrderStatus, PaymentMethod, PaymentStatus } from '@vong/shared';

export const kmDictionary = {
  nav: {
    home: 'ទំព័រដើម',
    products: 'ផលិតផល',
    electricBicycles: 'កង់អាគុយ',
    batteries: 'អាគុយ',
    spareParts: 'គ្រឿងបន្លាស់',
    accessories: 'គ្រឿងលម្អ',
    repairServices: 'សេវាជួសជុល',
    repairTrack: 'តាមដានការជួសជុល',
    about: 'អំពីយើង',
    contact: 'ទំនាក់ទំនង',
    faq: 'សំណួរញឹកញាប់',
    cart: 'កន្ត្រកទំនិញ',
    account: 'គណនី',
    login: 'ចូលគណនី',
    orders: 'ប្រវត្តិបញ្ជាទិញ',
    admin: 'គ្រប់គ្រងប្រព័ន្ធ',
    searchPlaceholder: 'ស្វែងរកកង់អាគុយ អាគុយ ឬគ្រឿងបន្លាស់...'
  },
  hero: {
    badge: 'មជ្ឈមណ្ឌលលក់ និងជួសជុលកង់អាគុយនៅកម្ពុជា',
    titleKm: 'ហាងលក់ និងជួសជុលកង់អាគុយគ្រប់ប្រភេទ',
    titleEn: 'PREMIUM ELECTRIC BIKES & PROFESSIONAL REPAIR SERVICES',
    subtitle: 'គុណភាព សេវាកម្ម និងទំនុកចិត្ត គឺជាអាទិភាពរបស់យើង។',
    ctaShop: 'មើលផលិតផល',
    ctaBookRepair: 'កក់សេវាជួសជុល',
    ctaTrackRepair: 'តាមដានការជួសជុល'
  },
  buttons: {
    buyNow: 'ទិញឥឡូវនេះ',
    addToCart: 'បន្ថែមទៅកន្ត្រក',
    bookRepair: 'កក់សេវាជួសជុល',
    contactUs: 'ទាក់ទងមកយើង',
    checkStatus: 'ពិនិត្យស្ថានភាព',
    placeOrder: 'បញ្ជាទិញ',
    save: 'រក្សាទុក',
    cancel: 'បោះបង់',
    viewAll: 'មើលទាំងអស់',
    callNow: 'ហៅទូរស័ព្ទ',
    telegram: 'តេឡេក្រាម',
    facebook: 'ហ្វេសប៊ុក',
    maps: 'ទីតាំងផែនទី',
    printReceipt: 'បោះពុម្ពវិក្កយបត្រ',
    logout: 'ចាកចេញ'
  },
  home: {
    featuredTitle: 'កង់អាគុយពិសេស',
    featuredSubtitle: 'ជ្រើសរើសកង់អាគុយគុណភាពខ្ពស់សម្រាប់ការធ្វើដំណើរប្រចាំថ្ងៃ',
    popularTitle: 'ផលិតផលពេញនិយម',
    batteriesTitle: 'អាគុយ ឆ្នាំងសាក និងគ្រឿងបន្ថែម',
    repairsTitle: 'សេវាកម្មជួសជុលកង់អាគុយវិជ្ជាជីវៈ',
    repairsSubtitle: 'ជាងជំនាញពិនិត្យ និងជួសជុលគ្រប់បញ្ហា អាគុយ ម៉ូទ័រ ដុំភ្លើង និងប្រព័ន្ធខ្សែភ្លើង',
    whyChooseTitle: 'ហេតុអ្វីគួរជ្រើសរើស VONG ELECTRONICS',
    whyChooseItems: [
      {
        title: 'គ្រឿងបន្លាស់ និងអាគុយមានគុណភាព',
        desc: 'ផ្គត់ផ្គង់អាគុយ ម៉ូទ័រ ដុំភ្លើង និងគ្រឿងបន្លាស់ស្តង់ដារ ដោយបង្ហាញព័ត៌មានជាក់ស្តែង។'
      },
      {
        title: 'ជាងជំនាញផ្នែកកង់អាគុយផ្ទាល់',
        desc: 'វិភាគបញ្ហាអាគុយ ម៉ូទ័រ កុងទ័រ និងខ្សែភ្លើងបានត្រឹមត្រូវ រហ័ស និងច្បាស់លាស់។'
      },
      {
        title: 'តាមដានការជួសជុលតាមអនឡាញ',
        desc: 'អាចពិនិត្យវឌ្ឍនភាព គ្រឿងបន្លាស់ប្រើប្រាស់ និងតម្លៃជួសជុលតាមលេខកូដកក់។'
      },
      {
        title: 'ទំនាក់ទំនងផ្ទាល់តាមទូរស័ព្ទ និង Telegram',
        desc: 'ប្រឹក្សាយោបល់រហ័សតាមលេខ 098578910 ឬ Telegram និងទីតាំងហាងពិតប្រាកដ។'
      }
    ],
    howRepairWorksTitle: 'របៀបកក់សេវាជួសជុល',
    howRepairSteps: [
      { step: '01', title: 'បំពេញទម្រង់កក់ និងរូបភាព', desc: 'ប្រាប់ម៉ាកកង់ បញ្ហា និងផ្ញើរូបភាពជាមួយពេលវេលាដែលអ្នកចង់មក។' },
      { step: '02', title: 'ទទួលលេខកូដតាមដាន', desc: 'ប្រព័ន្ធបង្កើតលេខកូដកក់ភ្លាមៗសម្រាប់តាមដានស្ថានភាពគ្រប់ពេល។' },
      { step: '03', title: 'ជាងត្រួតពិនិត្យ និងជួសជុល', desc: 'ជាងជំនាញពិនិត្យ កត់ត្រាការជួសជុល គ្រឿងបន្លាស់ និងជូនដំណឹងពេលរួចរាល់។' }
    ],
    reviewsTitle: 'មតិយោបល់អតិថិជនដែលបានផ្ទៀងផ្ទាត់',
    reviewsEmpty: 'មិនទាន់មានមតិយោបល់ដែលបានផ្ទៀងផ្ទាត់នៅឡើយទេ។ មតិយោបល់នឹងបង្ហាញតែពីការបញ្ជាទិញ ឬការជួសជុលពិតប្រាកដប៉ុណ្ណោះ។',
    faqTitle: 'សំណួរដែលសួរញឹកញាប់',
    videosTitle: 'វីដេអូពិតពីហាង VONG ELECTRONICS',
    videosSubtitle: 'ទស្សនាវីដេអូជាក់ស្តែងអំពីការថែទាំកង់អាគុយ ការដូរអាគុយ និងការជួសជុលម៉ូទ័រនៅហាងផ្ទាល់',
    ebikeVideoTitle: 'ការថែទាំ និងលាងសម្អាតកង់អាគុយ (#កង់អាគុយ)',
    ebikeVideoDesc: 'ច្រេះញ៊ាំអស់រលីង ឧស្សាហ៍លាងសម្អាតទើបប្រើបានយូរ — វីដេអូពិតពីហាង Vong Electronic។',
    repairVideoTitle: 'ជួសជុលម៉ូទ័រកង់អាគុយដែលមានបញ្ហាកន្ត្រាក់ៗ',
    repairVideoDesc: 'រួចរាល់ជួសជុលម៉ូទ័រដែលមានបញ្ហាកន្ត្រាក់ៗ ដោយជាងជំនាញរបស់ហាងផ្ទាល់។'
  },
  shop: {
    allProducts: 'ផលិតផលទាំងអស់',
    filterCategory: 'ប្រភេទផលិតផល',
    filterBrand: 'ម៉ាក',
    allBrands: 'ម៉ាកទាំងអស់',
    minPrice: 'តម្លៃទាបបំផុត ($)',
    maxPrice: 'តម្លៃខ្ពស់បំផុត ($)',
    sortLabel: 'តម្រៀបតាម',
    sortNewest: 'ថ្មីបំផុត',
    sortPriceAsc: 'តម្លៃ៖ ទាបទៅខ្ពស់',
    sortPriceDesc: 'តម្លៃ៖ ខ្ពស់ទៅទាប',
    sortPopular: 'ពេញនិយម',
    inStock: 'មានក្នុងស្តុក',
    outOfStock: 'អស់ពីស្តុក',
    lowStock: 'ជិតអស់ស្តុក',
    noProductsTitle: 'មិនទាន់មានផលិតផលសម្រាប់ប្រភេទនេះទេ',
    noProductsDesc: 'អ្នកគ្រប់គ្រងហាងអាចបន្ថែមផលិតផលពិតប្រាកដ តម្លៃ និងលក្ខណៈបច្ចេកទេសពីផ្ទាំង Admin។',
    specifications: 'លក្ខណៈបច្ចេកទេស',
    noSpecs: 'មិនទាន់មានព័ត៌មានលក្ខណៈបច្ចេកទេសត្រូវបានបញ្ចូលសម្រាប់ផលិតផលនេះទេ។',
    warranty: 'ការធានា',
    relatedProducts: 'ផលិតផលពាក់ព័ន្ធ',
    sku: 'លេខកូដទំនិញ (SKU)',
    contactForPrice: 'សាកសួរតម្លៃ',
    inquireToOrder: 'សូមទំនាក់ទំនង 098578910 ឬឆាត Telegram ដើម្បីសាកសួរតម្លៃ និងបញ្ជាទិញ។',
    quickView: 'មើលរហ័ស',
    viewDetails: 'មើលព័ត៌មានលម្អិត',
    photosCount: 'រូបភាព'
  },
  repairCategories: {
    BATTERY_INSPECTION: 'ពិនិត្យអាគុយ',
    BATTERY_REPLACEMENT: 'ផ្លាស់ប្តូរអាគុយ',
    BATTERY_CHARGING: 'បញ្ហាសាកអាគុយមិនចូល',
    MOTOR_REPAIR: 'ជួសជុលម៉ូទ័រ',
    CONTROLLER_REPAIR: 'ជួសជុលដុំភ្លើង (Controller)',
    CHARGER_REPAIR: 'ជួសជុលឆ្នាំងសាក',
    ELECTRICAL_WIRING: 'ជួសជុលប្រព័ន្ធខ្សែភ្លើង',
    BRAKE_REPAIR: 'ជួសជុលប្រព័ន្ធហ្វ្រាំង',
    TIRE_REPLACEMENT: 'ប្តូរសំបកកង់ / ពោះវៀន',
    DISPLAY_PANEL_REPAIR: 'ជួសជុលកុងទ័រ / អេក្រង់បង្ហាញ',
    THROTTLE_REPAIR: 'ជួសជុលដៃហ្គែរ',
    FULL_MAINTENANCE: 'ថែទាំ និងត្រួតពិនិត្យកង់អាគុយទាំងមូល',
    OTHER: 'សេវាជួសជុលផ្សេងៗទៀត'
  } satisfies Record<RepairCategory, string>,
  repairStatuses: {
    BOOKING_RECEIVED: 'បានទទួលការកក់',
    INSPECTION: 'កំពុងត្រួតពិនិត្យ',
    WAITING_FOR_PARTS: 'កំពុងរង់ចាំគ្រឿងបន្លាស់',
    REPAIRING: 'កំពុងជួសជុល',
    TESTING: 'កំពុងសាកល្បង',
    READY_FOR_PICKUP: 'រួចរាល់សម្រាប់មកយក',
    COMPLETED: 'បានបញ្ចប់',
    CANCELLED: 'បានបោះបង់'
  } satisfies Record<RepairStatus, string>,
  orderStatuses: {
    PENDING: 'កំពុងរង់ចាំ',
    CONFIRMED: 'បានបញ្ជាក់',
    PROCESSING: 'កំពុងរៀបចំ',
    SHIPPED: 'កំពុងដឹកជញ្ជូន',
    COMPLETED: 'បានបញ្ចប់',
    CANCELLED: 'បានបោះបង់'
  } satisfies Record<OrderStatus, string>,
  paymentMethods: {
    COD: 'បង់ប្រាក់ពេលដឹកជញ្ជូន (Cash on Delivery)',
    PAY_AT_STORE: 'បង់ប្រាក់ផ្ទាល់នៅហាង (Pay at Store)',
    ABA_TRANSFER: 'ផ្ទេរប្រាក់តាម ABA Bank',
    KHQR_BAKONG: 'ទូទាត់តាម KHQR / Bakong'
  } satisfies Record<PaymentMethod, string>,
  paymentStatuses: {
    PENDING: 'មិនទាន់ទូទាត់',
    AWAITING_VERIFICATION: 'កំពុងរង់ចាំផ្ទៀងផ្ទាត់',
    PAID: 'បានទូទាត់រួចរាល់',
    FAILED: 'បរាជ័យ',
    REFUNDED: 'បានបង្វិលប្រាក់វិញ'
  } satisfies Record<PaymentStatus, string>,
  common: {
    loading: 'កំពុងផ្ទុកទិន្នន័យ...',
    errorGeneric: 'មានបញ្ហាក្នុងការតភ្ជាប់។ សូមព្យាយាមម្តងទៀត។',
    retry: 'ព្យាយាមម្តងទៀត',
    confirm: 'បញ្ជាក់',
    close: 'បិទ',
    khmer: 'ខ្មែរ',
    english: 'English'
  }
};

export type TranslationDictionary = typeof kmDictionary;
