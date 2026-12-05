import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Eye,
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
import { FounderCard } from '../components/FounderCard';
import { ProductCard } from '../components/ProductCard';
import { ProductQuickViewModal } from '../components/ProductQuickViewModal';
import { RevealBlock, StaggerGrid, StaggerItem } from '../components/MotionPrimitives';
import { EmptyState, ProductGridSkeleton } from '../components/States';
import { DualVideoShowcaseSection } from '../components/VideoShowcase';
import { useCurrency } from '../contexts/CurrencyContext';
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
  const { formatPrice, formatBoth } = useCurrency();
  const { settings } = useSettings();

  const [featured, setFeatured] = useState<ProductDTO[]>([]);
  const [popular, setPopular] = useState<ProductDTO[]>([]);
  const [batteriesAcc, setBatteriesAcc] = useState<ProductDTO[]>([]);
  const [reviews, setReviews] = useState<VerifiedReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductDTO | null>(null);

  useEffect(() => {
    if (featured.length <= 1 || heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % featured.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [featured.length, heroPaused]);

  const activeHeroBike = featured[heroIdx % Math.max(1, featured.length)] ?? null;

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
      <section className="relative overflow-hidden border-b border-[#10B981]/20 bg-[#050B08] py-12 sm:py-16 lg:py-20">
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(#10B981_1px,transparent_1px)] [background-size:28px_28px]" />
        {/* Animated Multi-Color EV Aurora Orbs */}
        <div className="ev-aurora-orb pointer-events-none absolute -left-24 top-10 h-[340px] w-[340px] rounded-full bg-[#10B981]/18 blur-[110px]" />
        <div className="ev-aurora-orb pointer-events-none absolute -right-24 top-1/2 h-[420px] w-[420px] -translate-y-1/2 rounded-full bg-[#06B6D4]/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 left-1/3 h-[220px] w-[300px] rounded-full bg-[#F59E0B]/10 blur-[110px]" />

        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 bg-gradient-to-r from-[#064E3B]/80 to-[#0E7490]/60 px-3.5 py-1 text-xs font-semibold text-cyan-200 shadow-sm">
              <Zap className="h-3.5 w-3.5 text-[#FBBF24]" />
              {t.hero.badge}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              {lang === 'en' ? t.hero.titleEn : t.hero.titleKm}
            </h1>
            <p className="ev-text-gradient mt-3 text-sm font-extrabold tracking-wider uppercase sm:text-base">
              {lang === 'en' ? t.hero.titleKm : t.hero.titleEn}
            </p>
            <p className="mt-3.5 max-w-2xl text-base leading-relaxed text-[#A7B5AC] sm:text-lg">
              {t.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to="/shop"
                className="ios-press ev-btn-gradient inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-sm font-extrabold transition"
              >
                {t.hero.ctaShop}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/repairs/book"
                className="ios-press inline-flex items-center gap-2 rounded-full border border-amber-400/45 bg-[#14221B]/90 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-md transition hover:border-amber-300 hover:bg-amber-500/15"
              >
                <Wrench className="h-4 w-4 text-amber-300" />
                {t.hero.ctaBookRepair}
              </Link>
              <Link
                to="/repairs/track"
                className="ios-press inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-5 py-3.5 text-sm font-semibold text-cyan-200 transition hover:border-cyan-300 hover:text-white"
              >
                {t.hero.ctaTrackRepair}
              </Link>
            </div>

            {/* Color-Coded Quick Category Pills */}
            <div className="mt-7 flex flex-wrap gap-2">
              {DEFAULT_PRODUCT_CATEGORIES.map((cat, cIdx) => {
                const pillAccent = [
                  'border-emerald-400/30 text-[#34D399] hover:border-emerald-400 hover:bg-emerald-500/15',
                  'border-cyan-400/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/15',
                  'border-amber-400/30 text-amber-300 hover:border-amber-400 hover:bg-amber-500/15',
                  'border-violet-400/30 text-violet-300 hover:border-violet-400 hover:bg-violet-500/15',
                  'border-teal-400/30 text-teal-300 hover:border-teal-400 hover:bg-teal-500/15',
                  'border-rose-400/30 text-rose-300 hover:border-rose-400 hover:bg-rose-500/15'
                ][cIdx % 6];
                return (
                  <Link
                    key={cat.slug}
                    to={
                      ['electric-bicycles', 'batteries', 'spare-parts', 'accessories'].includes(cat.slug)
                        ? `/${cat.slug}`
                        : `/shop?category=${cat.slug}`
                    }
                    className={`ios-press rounded-full border bg-[#101A15]/85 px-3.5 py-1.5 text-xs font-semibold transition ${pillAccent}`}
                  >
                    {pick(cat.nameKm, cat.nameEn)}
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Hero Flagship EV Showcase Carousel */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
            onMouseEnter={() => setHeroPaused(true)}
            onMouseLeave={() => setHeroPaused(false)}
          >
            {activeHeroBike ? (
              <div className="ios-card ev-glow-rim relative overflow-hidden rounded-[28px] p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo variant="icon" />
                    <div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#064E3B] to-[#0E7490] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
                        <Zap className="h-3 w-3 text-[#FBBF24]" />
                        {lang === 'km' ? 'ម៉ូដែលពិសេស Flagship' : 'Flagship Spotlight'}
                      </span>
                      <p className="mt-0.5 text-xs font-semibold text-[#A7B5AC]">
                        {activeHeroBike.brand?.name || 'VONG ELECTRONICS'}
                      </p>
                    </div>
                  </div>

                  {featured.length > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setHeroIdx((prev) => (prev - 1 + featured.length) % featured.length)
                        }
                        aria-label="Previous flagship model"
                        className="ios-press flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#08100C] text-white hover:border-cyan-400 hover:text-cyan-300"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="min-w-[38px] text-center text-xs font-bold text-[#A7B5AC]">
                        {heroIdx + 1}/{featured.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => setHeroIdx((prev) => (prev + 1) % featured.length)}
                        aria-label="Next flagship model"
                        className="ios-press flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[#08100C] text-white hover:border-cyan-400 hover:text-cyan-300"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Animated Flagship Bike Frame */}
                <div className="relative overflow-hidden rounded-[22px] border border-cyan-400/20 bg-gradient-to-b from-[#172B21] via-[#101C16] to-[#08100C] p-2">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeHeroBike.id}
                      initial={{ opacity: 0, x: 18, scale: 0.985 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -18, scale: 0.985 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <Link
                        to={`/products/${activeHeroBike.slug}`}
                        className="relative block aspect-[16/10] overflow-hidden rounded-[16px] bg-[#08100C]"
                      >
                        {activeHeroBike.images[0]?.url ? (
                          <img
                            src={activeHeroBike.images[0].url}
                            alt={pick(activeHeroBike.nameKm, activeHeroBike.nameEn)}
                            className="h-full w-full object-cover transition duration-500 hover:scale-[1.03]"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#34D399]/50">
                            <Zap className="h-14 w-14" />
                          </div>
                        )}
                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B08]/80 via-transparent to-transparent" />
                        <div className="photo-overlay-light absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
                          <div>
                            <h2 className="text-lg font-extrabold text-white sm:text-xl">
                              {pick(activeHeroBike.nameKm, activeHeroBike.nameEn)}
                            </h2>
                            <p className="text-xs text-cyan-200">
                              {pick(activeHeroBike.category.nameKm, activeHeroBike.category.nameEn)}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-cyan-400/40 bg-[#050B08]/85 px-3 py-1.5 text-right backdrop-blur-md">
                            <div className="ev-text-gradient text-base font-extrabold">
                              {activeHeroBike.effectivePriceUsd > 0
                                ? formatPrice(activeHeroBike.effectivePriceUsd)
                                : t.shop.contactForPrice}
                            </div>
                            {activeHeroBike.effectivePriceUsd > 0 && (
                              <div className="text-[10px] text-[#A7B5AC]">
                                {formatBoth(activeHeroBike.effectivePriceUsd).usd} •{' '}
                                {formatBoth(activeHeroBike.effectivePriceUsd).khr}
                              </div>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Color-Coded Flagship Spec Pills */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5">
                    {activeHeroBike.specifications
                      .filter((s) => !s.specKeyEn.toLowerCase().includes('model'))
                      .slice(0, 4)
                      .map((spec) => {
                        const k = spec.specKeyEn.toLowerCase();
                        const chipTone =
                          k.includes('motor') || k.includes('watt')
                            ? 'border-amber-400/35 bg-amber-500/12 text-amber-300'
                            : k.includes('battery')
                              ? 'border-cyan-400/35 bg-cyan-500/12 text-cyan-300'
                              : 'border-emerald-400/35 bg-emerald-500/12 text-[#34D399]';
                        return (
                          <span
                            key={spec.id}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-bold ${chipTone}`}
                          >
                            {pick(spec.specValueKm, spec.specValueEn)}
                          </span>
                        );
                      })}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(activeHeroBike)}
                      className="ios-press inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white hover:border-cyan-400"
                    >
                      <Eye className="h-3.5 w-3.5 text-cyan-300" />
                      {t.shop.quickView}
                    </button>
                    <Link
                      to={`/products/${activeHeroBike.slug}`}
                      className="ios-press ev-btn-gradient inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-extrabold"
                    >
                      {t.shop.viewDetails}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>

                {/* Model Switcher Tabs */}
                {featured.length > 1 && (
                  <div className="mt-3.5 flex flex-wrap items-center justify-center gap-1.5">
                    {featured.map((item, idx) => {
                      const shortModel = item.nameEn
                        .replace(/BENLG|Electric Scooter|Electric Bicycle|Model/gi, '')
                        .trim();
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setHeroIdx(idx)}
                          aria-label={`Show ${pick(item.nameKm, item.nameEn)}`}
                          className={`ios-press rounded-full px-3 py-1 text-[11px] font-bold transition ${
                            idx === heroIdx
                              ? 'bg-gradient-to-r from-[#10B981] to-[#06B6D4] text-[#04100B] shadow-sm'
                              : 'border border-white/10 bg-[#08100C]/85 text-[#A7B5AC] hover:border-cyan-400/45 hover:text-white'
                          }`}
                        >
                          {shortModel || `#${idx + 1}`}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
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
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Electric Bicycles & Repair Videos Showcase */}
      <DualVideoShowcaseSection />

      {/* Featured Electric Bicycles */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <RevealBlock className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              EV FLAGSHIP LINEUP
            </span>
            <h2 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
              {t.home.featuredTitle}
            </h2>
            <p className="mt-1.5 text-sm text-[#A7B5AC]">{t.home.featuredSubtitle}</p>
          </div>
          <Link
            to="/electric-bicycles"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-300 hover:underline"
          >
            {t.buttons.viewAll}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </RevealBlock>

        {loading ? (
          <ProductGridSkeleton count={4} />
        ) : featured.length > 0 ? (
          <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <StaggerItem key={p.id}>
                <ProductCard product={p} onQuickView={setQuickViewProduct} />
              </StaggerItem>
            ))}
          </StaggerGrid>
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
            <RevealBlock className="mb-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
                  BEST SELLING MODELS
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white">{t.home.popularTitle}</h2>
              </div>
              <Link to="/shop?sort=popular" className="text-sm font-bold text-amber-300 hover:underline">
                {t.buttons.viewAll}
              </Link>
            </RevealBlock>
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : popular.length > 0 ? (
              <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {popular.map((p) => (
                  <StaggerItem key={p.id}>
                    <ProductCard product={p} onQuickView={setQuickViewProduct} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <EmptyState title={t.shop.noProductsTitle} description={t.shop.noProductsDesc} />
            )}
          </div>

          <div>
            <RevealBlock className="mb-6 flex items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                  POWER & CHARGING
                </span>
                <h2 className="mt-1 text-2xl font-extrabold text-white">{t.home.batteriesTitle}</h2>
              </div>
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
            </RevealBlock>
            {loading ? (
              <ProductGridSkeleton count={4} />
            ) : batteriesAcc.length > 0 ? (
              <StaggerGrid className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {batteriesAcc.map((p) => (
                  <StaggerItem key={p.id}>
                    <ProductCard product={p} onQuickView={setQuickViewProduct} />
                  </StaggerItem>
                ))}
              </StaggerGrid>
            ) : (
              <EmptyState title={t.shop.noProductsTitle} description={t.shop.noProductsDesc} />
            )}
          </div>
        </div>
      </section>

      {/* Real Store Showroom Photo Strip */}
      <section className="mx-auto max-w-7xl px-4 py-14">
        <RevealBlock className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-300">
              VONG ELECTRONICS • SHOWROOM
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-white sm:text-3xl">
              {lang === 'km'
                ? 'រូបភាពជាក់ស្តែងពីហាង VONG ELECTRONICS'
                : 'Inside Our Cambodia E-Bike Showroom'}
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-cyan-300 hover:underline"
          >
            {t.hero.ctaShop}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </RevealBlock>

        <StaggerGrid className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <StaggerItem key={n}>
              <Link
                to="/shop"
                className="ios-card group block aspect-[3/4] overflow-hidden rounded-[20px] p-1"
              >
                <img
                  src={`/images/showroom/${String(n).padStart(2, '0')}.jpg`}
                  alt={`VONG ELECTRONICS showroom ${n}`}
                  loading="lazy"
                  className="h-full w-full rounded-[16px] object-cover transition-transform duration-500 group-hover:scale-108"
                />
              </Link>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </section>

      {/* Repair Services & 13 Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <RevealBlock className="lg:col-span-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-amber-300">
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
                className="ios-press ev-btn-gradient rounded-full px-5 py-3 text-sm font-extrabold"
              >
                {t.buttons.bookRepair}
              </Link>
              <Link
                to="/repairs/track"
                className="ios-press rounded-full border border-cyan-400/40 bg-[#14221B] px-5 py-3 text-sm font-bold text-white hover:border-cyan-300"
              >
                {t.buttons.checkStatus}
              </Link>
            </div>
          </RevealBlock>

          <StaggerGrid className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
            {REPAIR_CATEGORIES.map((cat, idx) => {
              const accentIcon =
                idx % 3 === 0
                  ? 'text-[#34D399]'
                  : idx % 3 === 1
                    ? 'text-cyan-300'
                    : 'text-amber-300';
              return (
                <StaggerItem key={cat}>
                  <Link
                    to={`/repairs/book?category=${cat}`}
                    className="ios-press flex items-center gap-3 rounded-2xl border border-[#10B981]/18 bg-[#14221B] px-4 py-3 text-sm font-medium text-white transition hover:border-cyan-400/55 hover:bg-[#101A15]"
                  >
                    <CheckCircle2 className={`h-4 w-4 shrink-0 ${accentIcon}`} />
                    <span>{t.repairCategories[cat]}</span>
                  </Link>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Why Choose & How Repair Works */}
      <section className="border-y border-white/5 bg-[#101A15]/40 py-16">
        <div className="mx-auto max-w-7xl px-4">
          <RevealBlock>
            <h2 className="text-center text-2xl font-extrabold text-white sm:text-3xl">
              {t.home.whyChooseTitle}
            </h2>
          </RevealBlock>
          <StaggerGrid className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.whyChooseItems.map((item, idx) => {
              const badgeColors = [
                'bg-emerald-500/18 text-[#34D399] border border-emerald-400/35',
                'bg-cyan-500/18 text-cyan-300 border border-cyan-400/35',
                'bg-amber-500/18 text-amber-300 border border-amber-400/35',
                'bg-violet-500/18 text-violet-300 border border-violet-400/35'
              ][idx % 4];
              return (
                <StaggerItem key={idx}>
                  <div className="ios-card h-full rounded-[24px] p-6">
                    <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${badgeColors}`}>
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
                </StaggerItem>
              );
            })}
          </StaggerGrid>

          <RevealBlock>
            <h2 className="mt-16 text-center text-2xl font-extrabold text-white sm:text-3xl">
              {t.home.howRepairWorksTitle}
            </h2>
          </RevealBlock>
          <StaggerGrid className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {t.home.howRepairSteps.map((s, idx) => {
              const stepAccent = ['text-[#34D399]', 'text-cyan-300', 'text-amber-300'][idx % 3];
              return (
                <StaggerItem key={s.step}>
                  <div className="ios-card h-full rounded-[24px] bg-[#050B08] p-6">
                    <span className={`text-xs font-extrabold tracking-widest ${stepAccent}`}>
                      STEP {s.step}
                    </span>
                    <h3 className="mt-2 text-lg font-bold text-white">{s.title}</h3>
                    <p className="mt-2 text-sm text-[#A7B5AC]">{s.desc}</p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* Verified Customer Reviews OR Store Trust Strip (Zero fake reviews) */}
      {reviews.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 py-14">
          <h2 className="text-2xl font-extrabold text-white">{t.home.reviewsTitle}</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="ios-card rounded-[24px] p-5"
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
        </section>
      ) : (
        <section className="mx-auto max-w-7xl px-4 py-12">
          <div className="ios-card rounded-[28px] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#34D399]">
                  <ShieldCheck className="h-4 w-4" />
                  VONG ELECTRONICS • CAMBODIA
                </span>
                <h2 className="mt-1.5 text-xl font-extrabold text-white sm:text-2xl">
                  {lang === 'km'
                    ? 'ទំនាក់ទំនង និងទីតាំងហាងផ្ទាល់'
                    : 'Direct Store Channels & Verified Service Center'}
                </h2>
              </div>
              <Link
                to="/repairs/track"
                className="ios-press rounded-full border border-[#10B981]/45 bg-[#064E3B]/70 px-4 py-2 text-xs font-bold text-[#34D399] hover:bg-[#10B981] hover:text-[#050B08]"
              >
                {t.hero.ctaTrackRepair}
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <a
                href={`tel:${settings.phone}`}
                className="ios-press rounded-[20px] border border-emerald-400/25 bg-[#08100C]/85 p-4 transition hover:border-emerald-400"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/18 text-[#34D399]">
                  <Phone className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#A7B5AC]">{t.buttons.callNow}</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{settings.phone}</p>
              </a>

              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-press rounded-[20px] border border-cyan-400/25 bg-[#08100C]/85 p-4 transition hover:border-cyan-400"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/18 text-cyan-300">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#A7B5AC]">Telegram</p>
                <p className="mt-0.5 text-base font-extrabold text-white">@kreusna4015</p>
              </a>

              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ios-press rounded-[20px] border border-amber-400/25 bg-[#08100C]/85 p-4 transition hover:border-amber-400"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/18 text-amber-300">
                  <MapPin className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#A7B5AC]">{t.buttons.maps}</p>
                <p className="mt-0.5 text-base font-extrabold text-white">
                  {lang === 'km' ? 'បើកមើលទីតាំងហាង' : 'Open Store Location'}
                </p>
              </a>

              <Link
                to="/repairs/book"
                className="ios-press rounded-[20px] border border-violet-400/25 bg-[#08100C]/85 p-4 transition hover:border-violet-400"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/18 text-violet-300">
                  <Wrench className="h-5 w-5" />
                </div>
                <p className="mt-3 text-xs font-semibold text-[#A7B5AC]">{t.nav.repairServices}</p>
                <p className="mt-0.5 text-base font-extrabold text-white">{t.buttons.bookRepair}</p>
              </Link>
            </div>
          </div>
        </section>
      )}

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
                    className="overflow-hidden rounded-2xl border border-[#10B981]/20 bg-[#14221B]"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-bold text-white"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-cyan-300 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.22 }}
                          className="overflow-hidden border-t border-white/5"
                        >
                          <div className="px-5 py-3.5 text-sm leading-relaxed text-[#A7B5AC]">
                            {item.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="ios-card ev-glow-rim rounded-[26px] p-6 sm:p-8">
              <h2 className="text-xl font-extrabold text-white">{t.buttons.contactUs}</h2>
              <p className="mt-2 text-sm text-[#A7B5AC]">
                {lang === 'km' ? settings.taglineKm : settings.taglineEn}
              </p>

              <div className="mt-6 space-y-3">
                <a
                  href={`tel:${settings.phone}`}
                  className="ios-press ev-btn-gradient flex items-center justify-between rounded-[16px] px-4 py-3 text-sm font-extrabold"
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
                  className="ios-press flex items-center justify-between rounded-[16px] border border-cyan-400/25 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-cyan-400"
                >
                  <span>Telegram</span>
                  <span className="text-xs font-bold text-cyan-300">@kreusna4015</span>
                </a>
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex items-center justify-between rounded-[16px] border border-emerald-400/25 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-emerald-400"
                >
                  <span>Facebook</span>
                  <span className="text-xs font-bold text-[#34D399]">VONG ELECTRONICS</span>
                </a>
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex items-center justify-between rounded-[16px] border border-amber-400/25 bg-[#08100C]/90 px-4 py-3 text-sm font-semibold text-white hover:border-amber-400"
                >
                  <span>{t.buttons.maps}</span>
                  <MapPin className="h-4 w-4 text-amber-300" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Developer & Founder Section */}
      <section className="mx-auto max-w-7xl px-4 py-10">
        <RevealBlock>
          <FounderCard />
        </RevealBlock>
      </section>

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />
    </>
  );
}
