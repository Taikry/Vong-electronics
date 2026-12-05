import fs from 'node:fs';
import path from 'node:path';

const SOURCE_JSON =
  process.argv[2] || path.join(process.env.USERPROFILE || '', 'Downloads', 'vong_tg_catalog.json');
const WEB_PUBLIC_IMAGES = path.resolve(process.cwd(), 'apps/web/public/images/telegram');
const OUTPUT_CATALOG = path.resolve(process.cwd(), 'apps/api/prisma/telegram-catalog.json');

if (!fs.existsSync(SOURCE_JSON)) {
  console.error(`Source export not found: ${SOURCE_JSON}`);
  process.exit(1);
}

const rawMessages = JSON.parse(fs.readFileSync(SOURCE_JSON, 'utf8'));
const msgById = new Map(rawMessages.map((m) => [String(m.id), m]));

function getUniqueMediaFromMessages(messageIds, preferPrimaryMediaId = null) {
  const seen = new Set();
  const items = [];
  for (const id of messageIds) {
    const msg = msgById.get(String(id));
    if (!msg?.media) continue;
    for (const m of msg.media) {
      if (seen.has(m.mediaId) || !m.dataUrl) continue;
      seen.add(m.mediaId);
      items.push(m);
    }
  }
  if (preferPrimaryMediaId !== null) {
    const idx = items.findIndex((x) => String(x.mediaId) === String(preferPrimaryMediaId));
    if (idx > 0) {
      const [chosen] = items.splice(idx, 1);
      items.unshift(chosen);
    }
  }
  return items;
}

function saveProductImages(slug, mediaItems) {
  const dir = path.join(WEB_PUBLIC_IMAGES, slug);
  fs.mkdirSync(dir, { recursive: true });
  const urls = [];
  mediaItems.forEach((item, index) => {
    const filename = `${String(index + 1).padStart(2, '0')}.jpg`;
    const filePath = path.join(dir, filename);
    const base64 = item.dataUrl.split(',')[1];
    fs.writeFileSync(filePath, Buffer.from(base64, 'base64'));
    urls.push(`/images/telegram/${slug}/${filename}`);
  });
  return urls;
}

function spec(specKeyKm, specKeyEn, specValueKm, specValueEn = specValueKm) {
  return { specKeyKm, specKeyEn, specValueKm, specValueEn };
}

const PRODUCTS_DEF = [
  {
    sku: 'VE-TG-A2',
    slug: 'ebike-model-a2',
    nameKm: 'កង់អគ្គិសនី Model A2',
    nameEn: 'Electric Bicycle Model A2',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model A2 — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model A2 — 500W motor, 48V 15Ah battery.',
    msgIds: ['3'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'A2'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-B2404',
    slug: 'ebike-model-b2404',
    nameKm: 'កង់អគ្គិសនី Model B2404',
    nameEn: 'Electric Bicycle Model B2404',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model B2404 — កម្លាំងម៉ូទ័រ 400W, អាគុយ 48V 12Ah។',
    shortDescEn: 'Electric Bicycle Model B2404 — 400W motor, 48V 12Ah battery.',
    msgIds: ['10'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'B2404'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '400W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 12Ah')
    ]
  },
  {
    sku: 'VE-TG-C8',
    slug: 'ebike-model-c8',
    nameKm: 'កង់អគ្គិសនី Model C8',
    nameEn: 'Electric Bicycle Model C8',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model C8 — កម្លាំងម៉ូទ័រ 600W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model C8 — 600W motor, 48V 15Ah battery.',
    msgIds: ['17'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'C8'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '600W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-ELIGHTNING',
    slug: 'ebike-e-lightning',
    nameKm: 'កង់អគ្គិសនី E-Lightning',
    nameEn: 'Electric Bicycle E-Lightning',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'e-lightning', name: 'E-LIGHTNING' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី E-Lightning — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 12Ah។',
    shortDescEn: 'Electric Bicycle E-Lightning — 500W motor, 48V 12Ah battery.',
    msgIds: ['22'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'E-Lightning'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 12Ah')
    ]
  },
  {
    sku: 'VE-TG-GE',
    slug: 'ebike-model-ge',
    nameKm: 'កង់អគ្គិសនី Model Ge',
    nameEn: 'Electric Bicycle Model Ge',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model Ge — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model Ge — 500W motor, 48V 15Ah battery.',
    msgIds: ['26'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Ge'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-GS',
    slug: 'ebike-model-gs',
    nameKm: 'កង់អគ្គិសនី Model GS',
    nameEn: 'Electric Bicycle Model GS',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model GS — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model GS — 500W motor, 48V 15Ah battery.',
    msgIds: ['30'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'GS'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-J168',
    slug: 'ebike-model-j168',
    nameKm: 'កង់អគ្គិសនី Model J168',
    nameEn: 'Electric Bicycle Model J168',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model J168 — កម្លាំងម៉ូទ័រ 800W, អាគុយ 48V 25Ah។',
    shortDescEn: 'Electric Bicycle Model J168 — 800W motor, 48V 25Ah battery.',
    msgIds: ['36'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'J168'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '800W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 25Ah')
    ]
  },
  {
    sku: 'VE-TG-LX',
    slug: 'ebike-model-lx',
    nameKm: 'កង់អគ្គិសនី Model LX',
    nameEn: 'Electric Bicycle Model LX',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model LX — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 12Ah។',
    shortDescEn: 'Electric Bicycle Model LX — 500W motor, 48V 12Ah battery.',
    msgIds: ['42'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'LX'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 12Ah')
    ]
  },
  {
    sku: 'VE-TG-M8',
    slug: 'ebike-model-m8',
    nameKm: 'កង់អគ្គិសនី Model M8',
    nameEn: 'Electric Bicycle Model M8',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model M8 — កម្លាំងម៉ូទ័រ 600W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model M8 — 600W motor, 48V 15Ah battery.',
    msgIds: ['49'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'M8'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '600W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-M9',
    slug: 'ebike-model-m9',
    nameKm: 'កង់អគ្គិសនី Model M9',
    nameEn: 'Electric Bicycle Model M9',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model M9 — កម្លាំងម៉ូទ័រ 600W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model M9 — 600W motor, 48V 15Ah battery.',
    msgIds: ['58'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'M9'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '600W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-M29',
    slug: 'ebike-model-m29',
    nameKm: 'កង់អគ្គិសនី Model M29',
    nameEn: 'Electric Bicycle Model M29',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model M29 — កម្លាំងម៉ូទ័រ 800W, អាគុយ 48V 20Ah។',
    shortDescEn: 'Electric Bicycle Model M29 — 800W motor, 48V 20Ah battery.',
    msgIds: ['64'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'M29'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '800W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 20Ah')
    ]
  },
  {
    sku: 'VE-TG-N8',
    slug: 'ebike-model-n8',
    nameKm: 'កង់អគ្គិសនី Model N8',
    nameEn: 'Electric Bicycle Model N8',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'fjvv', name: 'FJVV' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model N8 — កម្លាំងម៉ូទ័រ 600W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model N8 — 600W motor, 48V 15Ah battery.',
    msgIds: ['72'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'N8'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '600W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-N9GT',
    slug: 'emoto-model-n9gt',
    nameKm: 'ម៉ូតូអគ្គិសនី Model N9GT',
    nameEn: 'Electric Scooter Model N9GT',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូតូអគ្គិសនី Model N9GT — កម្លាំងម៉ូទ័រ 1200W, អាគុយ 72V 20Ah។',
    shortDescEn: 'Electric Scooter Model N9GT — 1200W motor, 72V 20Ah battery.',
    msgIds: ['76', '77'],
    preferPrimaryMediaId: 82,
    specs: [
      spec('ម៉ូដែល', 'Model', 'N9GT'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1200W'),
      spec('ទំហំអាគុយ', 'Battery', '72V 20Ah')
    ]
  },
  {
    sku: 'VE-TG-Q8',
    slug: 'ebike-model-q8',
    nameKm: 'កង់អគ្គិសនី Model Q8',
    nameEn: 'Electric Bicycle Model Q8',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model Q8 — កម្លាំងម៉ូទ័រ 500W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model Q8 — 500W motor, 48V 15Ah battery.',
    msgIds: ['87'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Q8'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-BYY',
    slug: 'ebike-model-byy',
    nameKm: 'កង់អគ្គិសនី Model Byy',
    nameEn: 'Electric Bicycle Model Byy',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Model Byy — កម្លាំងម៉ូទ័រ 600W, អាគុយ 48V 15Ah។',
    shortDescEn: 'Electric Bicycle Model Byy — 600W motor, 48V 15Ah battery.',
    msgIds: ['94'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Byy'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '600W'),
      spec('ទំហំអាគុយ', 'Battery', '48V 15Ah')
    ]
  },
  {
    sku: 'VE-TG-MAGA5',
    slug: 'emoto-maga-5',
    nameKm: 'ម៉ូតូអគ្គិសនី MAGA-5',
    nameEn: 'Electric Scooter MAGA-5',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូតូអគ្គិសនី MAGA-5 — 500W, 48V 20Ah, ល្បឿន 42km/h, ចម្ងាយ 40km, ប្រព័ន្ធ NFC។',
    shortDescEn: 'Electric Scooter MAGA-5 — 500W, 48V 20Ah Lead-acid, 42 km/h, 40 km range, NFC.',
    explicitMediaPick: [
      { msgId: '111', mediaIds: [111] },
      { msgId: '114', mediaIds: [119, 120, 121, 122] }
    ],
    specs: [
      spec('ម៉ូដែល', 'Model', 'MAGA-5'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W (10" Hub Motor)'),
      spec('អាគុយ', 'Battery', '48V 20Ah Lead-acid'),
      spec('ល្បឿនអតិបរមា', 'Max Speed', '≤ 42 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '≥ 40 km'),
      spec('សំបកកង់', 'Tire (F/R)', '3.00-10 Tubeless'),
      spec('ហ្វ្រាំង', 'Brake (F/R)', 'Disk / Drum'),
      spec('ទំហំ', 'Dimensions', '1700 × 650 × 1050 mm'),
      spec('ប្រព័ន្ធសោ', 'Start System', 'NFC')
    ]
  },
  {
    sku: 'VE-TG-TSL',
    slug: 'emoto-dahua-tsl',
    nameKm: 'ម៉ូតូអគ្គិសនី DAHUA TSL',
    nameEn: 'DAHUA Electric Scooter TSL',
    categorySlug: 'electric-scooters',
    brand: { slug: 'dahua', name: 'DAHUA' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូតូអគ្គិសនី DAHUA TSL — 1000W, 60V 20Ah, ល្បឿន 45km/h, ចម្ងាយ 50km, ប្រព័ន្ធ NFC។',
    shortDescEn: 'DAHUA Electric Scooter TSL — 1000W, 60V 20Ah Lead-acid, 45 km/h, 50 km range, NFC.',
    explicitMediaPick: [
      { msgId: '111', mediaIds: [112] },
      { msgId: '105', mediaIds: [105, 106, 107, 108, 109, 110] }
    ],
    specs: [
      spec('ម៉ូដែល', 'Model', 'TSL'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1000W (10" Hub Motor)'),
      spec('អាគុយ', 'Battery', '60V 20Ah Lead-acid'),
      spec('ឧបករណ៍បញ្ជា', 'Controller', '60V 30A'),
      spec('ល្បឿនអតិបរមា', 'Max Speed', '45 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '≥ 50 km'),
      spec('សំបកកង់', 'Tire (F/R)', '3.00-10 Tubeless'),
      spec('ហ្វ្រាំង', 'Brake (F/R)', 'Disk / Drum'),
      spec('ទំហំ', 'Dimensions', '1750 × 750 × 1100 mm'),
      spec('ប្រព័ន្ធសោ', 'Start System', 'NFC')
    ]
  },
  {
    sku: 'VE-TG-SURRON',
    slug: 'surron-electric-dirt-bike',
    nameKm: 'ម៉ូតូអគ្គិសនី Off-Road Surron',
    nameEn: 'Surron Electric Off-Road Dirt Bike',
    categorySlug: 'other-electric-bicycles',
    brand: { slug: 'surron', name: 'Surron' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូតូអគ្គិសនីប្រភេទ Off-Road ម៉ាក Surron បំពាក់កុងទ័រឌីជីថល និងសំបកកង់ផ្លូវលំបាក។',
    shortDescEn: 'Surron electric off-road dirt bike with digital LCD instrument cluster and knobby tires.',
    msgIds: ['124', '128', '129'],
    specs: [
      spec('ម៉ាក', 'Brand', 'Surron'),
      spec('ប្រភេទ', 'Category', 'Off-Road Electric Dirt Bike', 'Off-Road Electric Dirt Bike')
    ]
  },
  {
    sku: 'VE-TG-SIBER2026',
    slug: 'siber-truck-2026-golf-cart',
    nameKm: 'ឡានកូនហ្គោលខ្នាតធំ Model SIBER TRUCK 2026',
    nameEn: 'Electric Utility Cart SIBER TRUCK 2026',
    categorySlug: 'other-electric-bicycles',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឡានកូនហ្គោលខ្នាតធំ SIBER TRUCK 2026 — 4000W, 72V 100Ah, ចម្ងាយ 80-90km, កាមេរ៉ាថយក្រោយ និងហ្វ្រាំងអូតូ។',
    shortDescEn: 'SIBER TRUCK 2026 — 4000W motor, 72V 100Ah battery, 80-90 km range, reverse camera, auto hill-descent brake.',
    msgIds: ['135'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'SIBER TRUCK 2026'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '4000W'),
      spec('អាគុយ', 'Battery', '72V 100Ah'),
      spec('ចម្ងាយបើកបរ', 'Range', '80 - 90 km'),
      spec('ប្រព័ន្ធហ្វ្រាំង', 'Braking', 'ហ្វ្រាំងអូតូការពារពេលចុះចំណោទ', 'Auto hill-descent brake'),
      spec('កាមេរ៉ា', 'Camera', 'កាមេរ៉ាសម្រាប់មើលពេលថយក្រោយ', 'Reverse camera'),
      spec('សំបកកង់', 'Tires', 'Cross ខ្នាតធំ', 'Heavy-duty Cross tires'),
      spec('ទំហំ (ក×ទ×ប)', 'Dimensions (H×W×L)', '2.10m × 1.20m × 4.20m')
    ]
  },
  {
    sku: 'VE-TG-LEO4-EX008',
    slug: 'emoto-leo-4-ex008',
    nameKm: 'ម៉ូតូអគ្គិសនី LEO-4 EX008',
    nameEn: 'BENLG LEO-4 EX008 Electric Scooter',
    categorySlug: 'electric-scooters',
    brand: { slug: 'benlg', name: 'BENLG' },
    regularPriceUsd: 1599,
    isFeatured: true,
    isPopular: true,
    shortDescKm: 'ម៉ូតូអគ្គិសនី LEO-4 EX008 — កម្លាំង 3000W, អាគុយ 72V 35Ah, ល្បឿន 80km/h, ចម្ងាយ 80km។',
    shortDescEn: 'LEO-4 EX008 — 3000W motor, 72V 35Ah battery, 80 km/h top speed, 80 km range.',
    msgIds: ['140'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'LEO-4 EX008'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '3000W'),
      spec('អាគុយ', 'Battery', '72V 35Ah'),
      spec('ល្បឿនអតិបរមា', 'Top Speed', '80 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '80 km')
    ]
  },
  {
    sku: 'VE-TG-LEO3',
    slug: 'emoto-leo-3',
    nameKm: 'ម៉ូតូអគ្គិសនី LEO-3',
    nameEn: 'BENLG LEO-3 Electric Scooter',
    categorySlug: 'electric-scooters',
    brand: { slug: 'benlg', name: 'BENLG' },
    regularPriceUsd: 1399,
    isFeatured: true,
    isPopular: true,
    shortDescKm: 'ម៉ូតូអគ្គិសនី LEO-3 — កម្លាំង 2000W, អាគុយ 72V 35Ah, ល្បឿន 80km/h, ចម្ងាយ 100km។',
    shortDescEn: 'LEO-3 — 2000W motor, 72V 35Ah battery, 80 km/h top speed, 100 km range.',
    msgIds: ['141'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'LEO-3'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '2000W'),
      spec('អាគុយ', 'Battery', '72V 35Ah'),
      spec('ល្បឿនអតិបរមា', 'Top Speed', '80 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '100 km')
    ]
  },
  {
    sku: 'VE-TG-Q15',
    slug: 'ebike-model-q15',
    nameKm: 'ម៉ូតូកង់អគ្គិសនី Model Q15',
    nameEn: 'Electric Scooter Model Q15',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'benlg', name: 'BENLG' },
    regularPriceUsd: 580,
    isFeatured: true,
    isPopular: true,
    shortDescKm: 'ម៉ូដែល Q15 រូបរាងធំ — កម្លាំងម៉ូទ័រ 800W, អាគុយ 48V 25A។',
    shortDescEn: 'Model Q15 Large Body — 800W motor, 48V 25A battery.',
    msgIds: ['142'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Q15'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '800W'),
      spec('អាគុយ', 'Battery', '48V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-Q13',
    slug: 'ebike-model-q13',
    nameKm: 'ម៉ូតូកង់អគ្គិសនី Model Q13',
    nameEn: 'Electric Scooter Model Q13',
    categorySlug: 'standard-electric-bicycles',
    brand: null,
    regularPriceUsd: 560,
    isFeatured: true,
    isPopular: false,
    shortDescKm: 'ម៉ូដែល Q13 រូបរាងធំ — កម្លាំងម៉ូទ័រ 800W, អាគុយ 48V 25A។',
    shortDescEn: 'Model Q13 Large Body — 800W motor, 48V 25A battery.',
    msgIds: ['148'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Q13'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '800W'),
      spec('អាគុយ', 'Battery', '48V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-M63',
    slug: 'emoto-model-m63',
    nameKm: 'ម៉ូតូអគ្គិសនី Model M63',
    nameEn: 'Electric Scooter Model M63',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 700,
    isFeatured: false,
    isPopular: true,
    shortDescKm: 'ម៉ូដែល M63 រូបរាងធំ — កម្លាំងម៉ូទ័រ 1200W, អាគុយ 60V 25A។',
    shortDescEn: 'Model M63 Large Body — 1200W motor, 60V 25A battery.',
    msgIds: ['152'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'M63'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1200W'),
      spec('អាគុយ', 'Battery', '60V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-AE4',
    slug: 'emoto-model-ae4',
    nameKm: 'ម៉ូតូអគ្គិសនី Model AE4',
    nameEn: 'Electric Scooter Model AE4',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 920,
    isFeatured: false,
    isPopular: true,
    shortDescKm: 'ម៉ូដែល AE4 រូបរាងធំ — កម្លាំងម៉ូទ័រ 1500W, អាគុយ 72V 25A។',
    shortDescEn: 'Model AE4 Large Body — 1500W motor, 72V 25A battery.',
    msgIds: ['156'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'AE4'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1500W'),
      spec('អាគុយ', 'Battery', '72V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-DBS-SHARK',
    slug: 'emoto-dbs-shark',
    nameKm: 'ម៉ូតូអគ្គិសនី Model DBS-SHARK',
    nameEn: 'Electric Scooter DBS-SHARK',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 750,
    isFeatured: false,
    isPopular: true,
    shortDescKm: 'ម៉ូដែល DBS-SHARK រូបរាងធំ — កម្លាំងម៉ូទ័រ 1200W, អាគុយ 60V 25A។',
    shortDescEn: 'Model DBS-SHARK Large Body — 1200W motor, 60V 25A battery.',
    msgIds: ['160'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'DBS-SHARK'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1200W'),
      spec('អាគុយ', 'Battery', '60V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-S69',
    slug: 'emoto-model-s69',
    nameKm: 'ម៉ូតូអគ្គិសនី Model S69',
    nameEn: 'Electric Scooter Model S69',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 700,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូដែល S69 រូបរាងធំ — កម្លាំងម៉ូទ័រ 1200W, អាគុយ 60V 25A។',
    shortDescEn: 'Model S69 Large Body — 1200W motor, 60V 25A battery.',
    explicitMediaPick: [
      { msgId: '166', mediaIds: [166, 167, 168, 169] },
      { msgId: '227', mediaIds: [232, 233, 234, 235, 236] }
    ],
    specs: [
      spec('ម៉ូដែល', 'Model', 'S69'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1200W'),
      spec('អាគុយ', 'Battery', '60V 25A'),
      spec('រូបរាង', 'Body Size', 'រូបរាងធំ', 'Large Body')
    ]
  },
  {
    sku: 'VE-TG-MARS5',
    slug: 'ebike-benlg-mars-5',
    nameKm: 'កង់អគ្គិសនី BENLG Mars-5',
    nameEn: 'BENLG Mars-5 Electric Bicycle',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'benlg', name: 'BENLG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Mars-5 — កម្លាំង 500W, អាគុយ 48V 20Ah, ល្បឿន 45km/h, ចម្ងាយ 45km។',
    shortDescEn: 'BENLG Mars-5 — 500W motor, 48V 20Ah battery, 45 km/h top speed, 45 km range.',
    msgIds: ['171'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Mars-5'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('អាគុយ', 'Battery', '48V 20Ah'),
      spec('ល្បឿនអតិបរមា', 'Top Speed', '45 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '45 km')
    ]
  },
  {
    sku: 'VE-TG-MARS3A',
    slug: 'ebike-benlg-mars-3a-a3',
    nameKm: 'កង់អគ្គិសនី BENLG Mars 3A A3',
    nameEn: 'BENLG Mars 3A A3 Electric Bicycle',
    categorySlug: 'standard-electric-bicycles',
    brand: { slug: 'benlg', name: 'BENLG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អគ្គិសនី Mars 3A A3 — កម្លាំង 500W, អាគុយ 48V 20Ah, ល្បឿន 42km/h, ចម្ងាយ 45km។',
    shortDescEn: 'BENLG Mars 3A A3 — 500W motor, 48V 20Ah battery, 42 km/h top speed, 45 km range.',
    msgIds: ['172'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'Mars 3A A3'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '500W'),
      spec('អាគុយ', 'Battery', '48V 20Ah'),
      spec('ល្បឿនអតិបរមា', 'Top Speed', '42 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '45 km')
    ]
  },
  {
    sku: 'VE-TG-SC01',
    slug: 'emoto-model-sc01-lithium',
    nameKm: 'ម៉ូតូអគ្គិសនី Model SC01 (ថ្មលីចូម)',
    nameEn: 'Electric Scooter Model SC01 (Lithium)',
    categorySlug: 'electric-scooters',
    brand: null,
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ម៉ូតូអគ្គិសនី SC01 — អាគុយថ្មលីចូម 72V 30A, ល្បឿន 60km/h, ចម្ងាយបើកបរ 100km។',
    shortDescEn: 'Electric Scooter SC01 — 72V 30A Lithium battery, 60 km/h speed, 100 km range.',
    msgIds: ['212'],
    specs: [
      spec('ម៉ូដែល', 'Model', 'SC01'),
      spec('ប្រភេទអាគុយ', 'Battery', 'អាគុយថ្មលីចូម 72V 30A', '72V 30A Lithium Battery'),
      spec('ល្បឿនអតិបរមា', 'Top Speed', '60 km/h'),
      spec('ចម្ងាយបើកបរ', 'Range', '100 km')
    ]
  },
  {
    sku: 'VE-TG-M42',
    slug: 'emoto-e-lightning-m42',
    nameKm: 'កង់អាគុយអ៊ីឡៃថ៍នីង Model M42',
    nameEn: 'E-LIGHTNING Model M42',
    categorySlug: 'electric-scooters',
    brand: { slug: 'e-lightning', name: 'E-LIGHTNING' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'កង់អាគុយអ៊ីឡៃថ៍នីង M42 — កម្លាំងម៉ូទ័រ 1200W, អាគុយ 60V/20Ah, សំបកកង់ 300-10។',
    shortDescEn: 'E-LIGHTNING M42 — 1200W motor, 60V/20Ah battery, 300-10 tire.',
    msgIds: ['237'],
    specs: [
      spec('ម៉ាក / ម៉ូដែល', 'Brand / Model', 'E-LIGHTNING M42'),
      spec('កម្លាំងម៉ូទ័រ', 'Motor Power', '1200W'),
      spec('អាគុយ', 'Battery', '60V / 20Ah'),
      spec('សំបកកង់', 'Tire Size', '300-10')
    ]
  },
  {
    sku: 'VE-TG-CHG-48V12AH',
    slug: 'tianneng-charger-48v-12ah',
    nameKm: 'ឆ្នាំងសាក TIANNENG Digital Display 48V 12Ah',
    nameEn: 'TIANNENG Digital Display Charger 48V 12Ah',
    categorySlug: 'battery-chargers',
    brand: { slug: 'tianneng', name: 'TIANNENG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឆ្នាំងសាក TIANNENG Digital Display សម្រាប់អាគុយស្ងួត Lead-Acid 48V 12Ah។',
    shortDescEn: 'TIANNENG Digital Display Premium Charger for 48V 12Ah Lead-Acid Battery.',
    explicitMediaPick: [{ msgId: '222', mediaIds: [222] }],
    specs: [
      spec('ម៉ាក', 'Brand', 'TIANNENG'),
      spec('ប្រភេទអាគុយ', 'Battery Type', 'Lead-Acid (អាគុយស្ងួត)', 'Lead-Acid Battery'),
      spec('កម្លាំងសាក', 'Rating', '48V 12Ah'),
      spec('អេក្រង់', 'Display', 'Digital Display')
    ]
  },
  {
    sku: 'VE-TG-CHG-48V20AH',
    slug: 'tianneng-charger-48v-20ah',
    nameKm: 'ឆ្នាំងសាក TIANNENG Digital Display 48V 20Ah',
    nameEn: 'TIANNENG Digital Display Charger 48V 20Ah',
    categorySlug: 'battery-chargers',
    brand: { slug: 'tianneng', name: 'TIANNENG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឆ្នាំងសាក TIANNENG Digital Display សម្រាប់អាគុយស្ងួត Lead-Acid 48V 20Ah។',
    shortDescEn: 'TIANNENG Digital Display Premium Charger for 48V 20Ah Lead-Acid Battery.',
    explicitMediaPick: [{ msgId: '222', mediaIds: [223] }],
    specs: [
      spec('ម៉ាក', 'Brand', 'TIANNENG'),
      spec('ប្រភេទអាគុយ', 'Battery Type', 'Lead-Acid (អាគុយស្ងួត)', 'Lead-Acid Battery'),
      spec('កម្លាំងសាក', 'Rating', '48V 20Ah'),
      spec('អេក្រង់', 'Display', 'Digital Display')
    ]
  },
  {
    sku: 'VE-TG-CHG-60V20AH',
    slug: 'tianneng-charger-60v-20ah',
    nameKm: 'ឆ្នាំងសាក TIANNENG Digital Display 60V 20Ah',
    nameEn: 'TIANNENG Digital Display Charger 60V 20Ah',
    categorySlug: 'battery-chargers',
    brand: { slug: 'tianneng', name: 'TIANNENG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឆ្នាំងសាក TIANNENG Digital Display សម្រាប់អាគុយស្ងួត Lead-Acid 60V 20Ah។',
    shortDescEn: 'TIANNENG Digital Display Premium Charger for 60V 20Ah Lead-Acid Battery.',
    explicitMediaPick: [{ msgId: '222', mediaIds: [226] }],
    specs: [
      spec('ម៉ាក', 'Brand', 'TIANNENG'),
      spec('ប្រភេទអាគុយ', 'Battery Type', 'Lead-Acid (អាគុយស្ងួត)', 'Lead-Acid Battery'),
      spec('កម្លាំងសាក', 'Rating', '60V 20Ah'),
      spec('អេក្រង់', 'Display', 'Digital Display')
    ]
  },
  {
    sku: 'VE-TG-CHG-72V20AH',
    slug: 'tianneng-charger-72v-20ah',
    nameKm: 'ឆ្នាំងសាក TIANNENG Digital Display 72V 20Ah',
    nameEn: 'TIANNENG Digital Display Charger 72V 20Ah',
    categorySlug: 'battery-chargers',
    brand: { slug: 'tianneng', name: 'TIANNENG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឆ្នាំងសាក TIANNENG Digital Display សម្រាប់អាគុយស្ងួត Lead-Acid 72V 20Ah។',
    shortDescEn: 'TIANNENG Digital Display Premium Charger for 72V 20Ah Lead-Acid Battery.',
    explicitMediaPick: [{ msgId: '222', mediaIds: [224] }],
    specs: [
      spec('ម៉ាក', 'Brand', 'TIANNENG'),
      spec('ប្រភេទអាគុយ', 'Battery Type', 'Lead-Acid (អាគុយស្ងួត)', 'Lead-Acid Battery'),
      spec('កម្លាំងសាក', 'Rating', '72V 20Ah'),
      spec('អេក្រង់', 'Display', 'Digital Display')
    ]
  },
  {
    sku: 'VE-TG-CHG-72V35AH',
    slug: 'tianneng-charger-72v-35ah',
    nameKm: 'ឆ្នាំងសាក TIANNENG Digital Display 72V 35Ah',
    nameEn: 'TIANNENG Digital Display Charger 72V 35Ah',
    categorySlug: 'battery-chargers',
    brand: { slug: 'tianneng', name: 'TIANNENG' },
    regularPriceUsd: 0,
    isFeatured: false,
    isPopular: false,
    shortDescKm: 'ឆ្នាំងសាក TIANNENG Digital Display សម្រាប់អាគុយស្ងួត Lead-Acid 72V 35Ah។',
    shortDescEn: 'TIANNENG Digital Display Premium Charger for 72V 35Ah Lead-Acid Battery.',
    explicitMediaPick: [{ msgId: '222', mediaIds: [225] }],
    specs: [
      spec('ម៉ាក', 'Brand', 'TIANNENG'),
      spec('ប្រភេទអាគុយ', 'Battery Type', 'Lead-Acid (អាគុយស្ងួត)', 'Lead-Acid Battery'),
      spec('កម្លាំងសាក', 'Rating', '72V 35Ah'),
      spec('អេក្រង់', 'Display', 'Digital Display')
    ]
  }
];

fs.mkdirSync(WEB_PUBLIC_IMAGES, { recursive: true });

const outputCatalog = [];
let totalImagesWritten = 0;

for (const def of PRODUCTS_DEF) {
  let mediaItems = [];
  if (def.explicitMediaPick) {
    const seen = new Set();
    for (const pick of def.explicitMediaPick) {
      const msg = msgById.get(String(pick.msgId));
      if (!msg?.media) continue;
      for (const wantedId of pick.mediaIds) {
        const found = msg.media.find((m) => String(m.mediaId) === String(wantedId));
        if (found && !seen.has(String(found.mediaId)) && found.dataUrl) {
          seen.add(String(found.mediaId));
          mediaItems.push(found);
        }
      }
    }
  } else {
    mediaItems = getUniqueMediaFromMessages(def.msgIds, def.preferPrimaryMediaId ?? null);
  }

  if (mediaItems.length === 0) {
    console.warn(`Warning: no images found for ${def.sku}`);
  }

  const imageUrls = saveProductImages(def.slug, mediaItems);
  totalImagesWritten += imageUrls.length;

  outputCatalog.push({
    sku: def.sku,
    slug: def.slug,
    nameKm: def.nameKm,
    nameEn: def.nameEn,
    shortDescKm: def.shortDescKm,
    shortDescEn: def.shortDescEn,
    categorySlug: def.categorySlug,
    brand: def.brand,
    regularPriceUsd: def.regularPriceUsd,
    isFeatured: def.isFeatured,
    isPopular: def.isPopular,
    stockQuantity: 5,
    imageUrls,
    specs: def.specs
  });
}

fs.writeFileSync(OUTPUT_CATALOG, JSON.stringify(outputCatalog, null, 2), 'utf8');
console.log(
  `Imported ${outputCatalog.length} products and ${totalImagesWritten} images into ${WEB_PUBLIC_IMAGES} & ${OUTPUT_CATALOG}`
);
