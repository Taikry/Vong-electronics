import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Cpu,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Wrench,
  Zap
} from 'lucide-react';
import { DEFAULT_PRODUCT_CATEGORIES, REPAIR_CATEGORIES, type ProductDTO } from '@vong/shared';
import { BrandLogo } from '../components/BrandLogo';
import { ProductCard } from '../components/ProductCard';
import { EmptyState, ProductGridSkeleton } from '../components/States';
import { DualVideoShowcaseSection } from '../components/VideoShowcase';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';

interface VerifiedReviewItem {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  createdAt: string;
  product: { slug: string; nameKm: string; nameEn: string } | null;
}

export function HomePage() {
  const { lang, pick, t } = useI18n();
  const { settings } = useSettings();

  const [featured, setFeatured] = useState<ProductDTO[]>([]);
  const [popular, setPopular] = useState<ProductDTO[]>([]);
  const [batteriesAcc, setBatteriesAcc] = useState<ProductDTO[]>([]);
  const [reviews, setReviews] = useState<VerifiedReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [fRes, pRes, bRes, cRes, rRes] = await Promise.allSettled([
          apiRequest<ProductDTO[]>('/products?featured=true&pageSize=4'),
          apiRequest<ProductDTO[]>('/products?popular=true&pageSize=4'),
          apiRequest<ProductDTO[]>('/products?category=batteries&pageSize=4'),
          apiRequest<ProductDTO[]>('/products?category=chargers&pageSize=4'),
          apiRequest<VerifiedReviewItem[]>('/products/reviews/verified')
        ]);

        if (!active) return;
        if (fRes.status === 'fulfilled') setFeatured(fRes.value);
        if (pRes.status === 'fulfilled') setPopular(pRes.value);
        const batteries = bRes.status === 'fulfilled' ? bRes.value : [];
        const chargers = cRes.status === 'fulfilled' ? cRes.value : [];
        setBatteriesAcc(batteries.length > 0 ? batteries : chargers);
        if (rRes.status === 'fulfilled') setReviews(rRes.value);
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const faqs =
    lang === 'km'
      ? [
          {
            q: 'តើអាចកក់សេវាជួសជុលកង់អាគុយតាមអនឡាញបានដោយរបៀបណា?',
            a: 'ចុចលើប៊ូតុង "កក់សេវាជួសជុល" បំពេញឈ្មោះ លេខទូរស័ព្ទ ម៉ាកកង់ និងបញ្ហារួមទាំងរូបភាព។ បន្ទាប់មកអ្នកនឹងទទួលបានលេខកូដកក់សម្រាប់តាមដានស្ថានភាពជួសជុល។'
          },
          {
            q: 'តើអាចតាមដានស្ថានភាពកង់អាគុយដែលកំពុងជួសជុលបានទេ?',
            a: 'បាន! ចូលទៅកាន់ទំព័រ "តាមដានការជួសជុល" ហើយបញ្ចូលលេខកូដកក់ និងលេខទូរស័ព្ទរបស់លោកអ្នកដើម្បីមើលវឌ្ឍនភាពជាក់ស្តែង។'
          },
          {
            q: 'តើហាងទទួលយកវិធីបង់ប្រាក់ណាខ្លះ?',
            a: 'យើងទទួលយកការបង់ប្រាក់ពេលដឹកជញ្ជូន (COD) បង់ផ្ទាល់នៅហាង ផ្ទេរតាម ABA Bank និង KHQR / Bakong (ជាមួយការផ្ទៀងផ្ទាត់ត្រឹមត្រូវ)។'
          },
          {
            q: 'តើអាចទាក់ទងមកហាងដោយផ្ទាល់តាមណា?',
            a: `លោកអ្នកអាចទូរស័ព្ទទៅលេខ ${settings.phone} ឬផ្ញើសារតាម Telegram និងមើលទីតាំងតាម Google Maps នៅផ្នែកទំនាក់ទំនង។`
          }
        ]
      : [
          {
            q: 'How do I book an electric bicycle repair online?',
            a: 'Click "Book Repair Service", enter your name, phone number, e-bike brand, issue category, photos, and preferred date/time. You will receive an instant unique booking code.'
          },
          {
            q: 'How can I check my repair progress?',
            a: 'Visit the Track Repair page and verify with both your booking number and phone number to view live status updates, technician inspection notes, parts used, and costs.'
          },
          {
            q: 'What payment methods are accepted?',
            a: 'We support Cash on Delivery, Pay at Store, ABA Bank Transfer, and KHQR / Bakong. Transfers are verified before order confirmation.'
          },
          {
            q: 'How can I contact VONG ELECTRONICS directly?',
            a: `Call ${settings.phone}, message us on Telegram, reach out on Facebook, or open our store location via Google Maps.`
          }
        ];

  return (
    <>
      <SeoHead
        title={
          pick(settings.seoTitleKm, settings.seoTitleEn) ||
          (lang === 'en' ? `VONG ELECTRONICS | ${t.hero.titleEn}` : `VONG ELECTRONICS | ${t.hero.titleKm}`)
        }
        description={
          pick(settings.seoDescriptionKm, settings.seoDescriptionEn) ||
          `${settings.taglineKm} ${settings.taglineEn}`
        }
        canonicalPath="/"
      />

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#10B981]/15 bg-[#050B08] py-16 sm:py-24">
        <div className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(#10B981_1px,transparent_1px)] [background-size:28px_28px]" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#064E3B]/50 px-3.5 py-1 text-xs font-semibold text-[#34D399]">
              <Zap className="h-3.5 w-3.5" />
              {t.hero.badge}
            </span>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {lang === 'en' ? t.hero.titleEn : t.hero.titleKm}
            </h1>
            <p className="mt-3 text-sm font-bold tracking-wider text-[#34D399] uppercase sm:text-base">
              {lang === 'en' ? t.hero.titleKm : t.hero.titleEn}
            </p>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#A7B5AC] sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/shop"
                className="ios-press inline-flex items-center gap-2 rounded-full bg-[#10B981] px-6 py-3.5 text-sm font-extrabold text-[#050B08] shadow-lg transition hover:bg-[#34D399]"
              >
                {t.hero.ctaShop}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/repairs/book"
                className="ios-press inline-flex items-center gap-2 rounded-full border border-[#10B981]/50 bg-[#14221B]/90 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:border-[#34D399] hover:bg-[#064E3B]/60"
              >
                <Wrench className="h-4 w-4 text-[#34D399]" />
                {t.hero.ctaBookRepair}
              </Link>
              <Link
                to="/repairs/track"
                className="ios-press inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-5 py-3.5 text-sm font-semibold text-[#A7B5AC] transition hover:border-white/30 hover:text-white"
              >
                {t.hero.ctaTrackRepair}
              </Link>
            </div>
          </motion.div>

          {/* Hero Engineering Showcase Card (iOS Frosted Card) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="ios-card rounded-[28px] p-6 sm:p-8">
              <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                    VONG ELECTRONICS
                  </p>
                  <p className="mt-1 text-lg font-bold text-white">
                    {lang === 'km' ? 'សេវាកម្ម និងប្រភេទផលិតផលសំខាន់ៗ' : 'Core Sales & Service Pillars'}
                  </p>
                </div>
                <BrandLogo variant="icon" />
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                {DEFAULT_PRODUCT_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.slug}
                    to={
                      ['electric-bicycles', 'batteries', 'spare-parts', 'accessories'].includes(cat.slug)
                        ? `/${cat.slug}`
                        : `/shop?category=${cat.slug}`
                    }
                    className="ios-press group rounded-[18px] border border-white/10 bg-[#08100C]/80 p-3.5 transition hover:border-[#10B981]/60"
                  >
                    <p className="text-sm font-bold text-white group-hover:text-[#34D399]">
                      {pick(cat.nameKm, cat.nameEn)}
                    </p>
                    <p className="mt-1 text-xs text-[#A7B5AC]">
                      {cat.children?.length ?? 0}{' '}
                      {lang === 'km' ? 'ប្រភេទរង' : 'subcategories'}
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-[16px] border border-white/10 bg-[#050B08]/90 px-4 py-3 text-xs">
                <a
                  href={`tel:${settings.phone}`}
                  className="inline-flex items-center gap-1.5 font-bold text-[#34D399]"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {settings.phone}
                </a>
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#34D399]"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-[#10B981]" />
                  Telegram
                </a>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#34D399]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                  Google Maps
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Electric Bicycles & Repair Videos Showcase */}
      <DualVideoShowcaseSection />

      {/* Featured Electric Bicycles */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#A7B5AC]">{t.home.featuredSubtitle}</p>
          </div>
          <Link
            to="/electric-bicycles"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#34D399] hover:underline"
          >
            {t.buttons.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : featured.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            title={t.shop.noProductsTitle}
            description={t.shop.noProductsDesc}
            action={
              <Link
                to="/shop"
                className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#050B08]"
              >
                {t.hero.ctaShop}
              </Link>
            }
          />
        )}
      </section>

      {/* Popular Products & Batteries/Accessories */}
      <section className="border-y border-white/5 bg-[#101A15]/40 py-14">
        <div className="mx-auto max-w-7xl space-y-14 px-4">
          <div>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-white">{t.home.popularTitle}</h2>
              <Link to="/shop?sort=popular" className="text-sm font-bold text-[#34D399] hover:underline">
                {t.buttons.viewAll}
              </Link>
            </div>
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : popular.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {popular.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <EmptyState title={t.shop.noProductsTitle} description={t.shop.noProductsDesc} />
            )}
          </div>

          <div>
            <div className="mb-6 flex items-center justify-between gap-4">
              <h2 className="text-2xl font-extrabold text-white">{t.home.batteriesTitle}</h2>
              <Link
                to={
                  batteriesAcc[0]?.category.slug.includes('charger')
                    ? '/shop?category=chargers'
                    : '/batteries'
                }
                className="text-sm font-bold text-[#34D399] hover:underline"
              >
                {t.buttons.viewAll}
              </Link>
            </div>
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : batteriesAcc.length > 0 ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {batteriesAcc.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <EmptyState title={t.shop.noProductsTitle} description={t.shop.noProductsDesc} />
            )}
          </div>
        </div>
      </section>

      {/* Repair Services & 13 Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#34D399]">
              <Wrench className="h-4 w-4" />
              {t.nav.repairServices}
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              {t.home.repairsTitle}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A7B5AC]">
              {t.home.repairsSubtitle}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/repairs/book"
                className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-bold text-[#050B08] hover:bg-[#34D399]"
              >
                {t.buttons.bookRepair}
              </Link>
              <Link
                to="/repairs/track"
                className="rounded-xl border border-[#10B981]/40 bg-[#14221B] px-5 py-3 text-sm font-bold text-white hover:border-[#34D399]"
              >
                {t.buttons.checkStatus}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
            {REPAIR_CATEGORIES.map((cat) => (
              <Link
                key={cat}
                to={`/repairs/book?category=${cat}`}
                className="flex items-center gap-3 rounded-xl border border-[#10B981]/15 bg-[#14221B] px-4 py-3 text-sm font-medium text-white transition hover:border-[#10B981]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{t.repairCategories[cat]}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose & How Repair Works */}
      <section className="border-y border-white/5 bg-[#101A15]/40 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="text-center text-2xl font-extrabold text-white sm:text-3xl">
            {t.home.whyChooseTitle}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.whyChooseItems.map((item, idx) => (
              <div
                key={idx}
                className="rounded-2xl border border-[#10B981]/15 bg-[#14221B] p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#064E3B] text-[#34D399]">
                  {idx === 0 ? (
                    <ShieldCheck className="h-5 w-5" />
                  ) : idx === 1 ? (
                    <Cpu className="h-5 w-5" />
                  ) : idx === 2 ? (
                    <Wrench className="h-5 w-5" />
                  ) : (
                    <Phone className="h-5 w-5" />
                  )}
                </div>
                <h3 className="text-base font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A7B5AC]">{item.desc}</p>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-center text-2xl font-extrabold text-white sm:text-3xl">
            {t.home.howRepairWorksTitle}
          </h2>
          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.home.howRepairSteps.map((s) => (
              <div
                key={s.step}
                className="rounded-2xl border border-[#10B981]/20 bg-[#050B08] p-6"
              >
                <span className="text-xs font-extrabold tracking-widest text-[#10B981]">
                  STEP {s.step}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 text-sm text-[#A7B5AC]">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified Customer Reviews (Zero fake reviews) */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-2xl font-extrabold text-white">{t.home.reviewsTitle}</h2>
        <div className="mt-6">
          {reviews.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-5"
                >
                  <div className="flex items-center gap-1 text-[#34D399]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-white">{rev.comment}</p>
                  <p className="mt-4 text-xs font-semibold text-[#A7B5AC]">
                    {rev.customerName}
                    {rev.product ? ` — ${pick(rev.product.nameKm, rev.product.nameEn)}` : ''}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState title={t.home.reviewsTitle} description={t.home.reviewsEmpty} />
          )}
        </div>
      </section>

      {/* FAQ + Direct Contact Banner */}
      <section className="border-t border-white/5 bg-[#101A15]/40 py-14">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h2 className="text-2xl font-extrabold text-white">{t.home.faqTitle}</h2>
            <div className="mt-6 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className="overflow-hidden rounded-xl border border-[#10B981]/15 bg-[#14221B]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#34D399] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-white/5 px-5 py-3.5 text-sm leading-relaxed text-[#A7B5AC]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="ios-card rounded-[26px] p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-white">{t.buttons.contactUs}</h2>
              <p className="mt-2 text-sm text-[#A7B5AC]">
                {lang === 'km' ? settings.taglineKm : settings.taglineEn}
              </p>

              <div className="mt-6 space-y-3">
                <a
                  href={`tel:${settings.phone}`}
                  className="ios-press flex items-center justify-between rounded-[16px] bg-[#10B981] px-4 py-3 text-sm font-bold text-[#050B08] hover:bg-[#34D399]"
                >
                  <span className="inline-flex items-center gap-2">
                    <Phone className="h-4 w-4" />
                    {t.buttons.callNow}
                  </span>
                  <span>{settings.phone}</span>
                </a>
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex items-center justify-between rounded-[16px] border border-white/12 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-[#34D399]"
                >
                  <span>Telegram</span>
                  <span className="text-xs text-[#34D399]">@kreusna4015</span>
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex items-center justify-between rounded-[16px] border border-white/12 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-[#34D399]"
                >
                  <span>Facebook</span>
                  <span className="text-xs text-[#34D399]">VONG ELECTRONICS</span>
                </a>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex items-center justify-between rounded-[16px] border border-white/12 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-[#34D399]"
                >
                  <span>{t.buttons.maps}</span>
                  <MapPin className="h-4 w-4 text-[#34D399]" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
