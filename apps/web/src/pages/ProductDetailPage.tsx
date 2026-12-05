import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BatteryCharging,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Disc,
  Gauge,
  Maximize2,
  MessageCircle,
  Navigation,
  Phone,
  Shield,
  ShoppingCart,
  Star,
  X,
  Zap,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { ProductCard } from '../components/ProductCard';
import { ErrorState, LoadingSkeleton } from '../components/States';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';

interface ProductDetailPayload {
  product: ProductDTO;
  related: ProductDTO[];
  reviews: Array<{ id: string; customerName: string; rating: number; comment: string; createdAt: string }>;
}

export function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();
  const { settings } = useSettings();
  const { addItem } = useCart();
  const { notify } = useToast();

  const [data, setData] = useState<ProductDetailPayload | null>(null);
  const [selectedImg, setSelectedImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const specIcon = (keyEn: string) => {
    const k = keyEn.toLowerCase();
    if (k.includes('battery') || k.includes('rating')) return <BatteryCharging className="h-4 w-4 text-[#34D399]" />;
    if (k.includes('motor') || k.includes('controller')) return <Cpu className="h-4 w-4 text-[#34D399]" />;
    if (k.includes('speed')) return <Gauge className="h-4 w-4 text-[#34D399]" />;
    if (k.includes('range')) return <Navigation className="h-4 w-4 text-[#34D399]" />;
    if (k.includes('tire') || k.includes('brake')) return <Disc className="h-4 w-4 text-[#34D399]" />;
    return <CheckCircle2 className="h-4 w-4 text-[#34D399]" />;
  };

  useEffect(() => {
    if (!lightboxOpen || !data) return;
    const imgs = data.product.images;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setZoomed(false);
      }
      if (e.key === 'ArrowRight' && imgs.length > 1) {
        setSelectedImg((prev) => (prev + 1) % imgs.length);
      }
      if (e.key === 'ArrowLeft' && imgs.length > 1) {
        setSelectedImg((prev) => (prev - 1 + imgs.length) % imgs.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, data]);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setSelectedImg(0);
    setQty(1);
    apiRequest<ProductDetailPayload>(`/products/${encodeURIComponent(slug)}`)
      .then((res) => setData(res))
      .catch((err) => setError(err instanceof Error ? err.message : t.common.errorGeneric))
      .finally(() => setLoading(false));
  }, [slug, t.common.errorGeneric]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12">
        <LoadingSkeleton rows={6} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <ErrorState message={error ?? t.common.errorGeneric} onRetry={() => navigate('/shop')} />
      </div>
    );
  }

  const { product, related, reviews } = data;
  const name = pick(product.nameKm, product.nameEn);
  const description = pick(product.descriptionKm, product.descriptionEn);
  const shortDesc = pick(product.shortDescKm, product.shortDescEn);
  const warranty = pick(product.warrantyKm, product.warrantyEn);
  const dual = formatBoth(product.effectivePriceUsd);
  const hasDiscount =
    product.salePriceUsd !== null && product.salePriceUsd < product.regularPriceUsd;
  const isInquiryPrice = product.effectivePriceUsd <= 0;
  const outOfStock = product.stockQuantity <= 0;
  const activeImage = product.images[selectedImg]?.url;

  const handleAdd = async (goToCheckout = false) => {
    try {
      await addItem(product.id, qty);
      if (goToCheckout) {
        navigate('/checkout');
      } else {
        notify(`${name} — ${t.buttons.addToCart}`, 'success');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <SeoHead
        title={name}
        description={shortDesc || `${name} - VONG ELECTRONICS Cambodia`}
        canonicalPath={`/products/${product.slug}`}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Product',
          name,
          sku: product.sku,
          description: shortDesc || description || name,
          offers: isInquiryPrice
            ? undefined
            : {
                '@type': 'Offer',
                priceCurrency: 'USD',
                price: product.effectivePriceUsd,
                availability:
                  product.stockQuantity > 0
                    ? 'https://schema.org/InStock'
                    : 'https://schema.org/OutOfStock'
              }
        }}
      />

      <Link
        to="/shop"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#A7B5AC] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.shop.allProducts}
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Gallery */}
        <div className="lg:col-span-6">
          <div className="ios-card overflow-hidden rounded-[24px] p-2">
            <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-[18px] bg-[#08100C]">
              {activeImage ? (
                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="relative block h-full w-full cursor-zoom-in"
                  aria-label="Open fullscreen zoom gallery"
                >
                  <img
                    src={activeImage}
                    alt={name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="photo-overlay-light absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/75 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
                    <Maximize2 className="h-3.5 w-3.5 text-[#34D399]" />
                    {product.images.length > 1 ? `${selectedImg + 1}/${product.images.length}` : 'Zoom'}
                  </span>
                </button>
              ) : (
                <div className="flex h-full w-full items-center justify-center text-[#10B981]/50">
                  <Zap className="h-16 w-16" />
                </div>
              )}
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="mt-3 grid grid-cols-5 gap-2.5">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedImg(idx)}
                  className={`overflow-hidden rounded-xl border-2 ${
                    selectedImg === idx ? 'border-[#10B981]' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="aspect-square w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Summary & Actions */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-lg bg-[#064E3B] px-2.5 py-1 font-bold text-[#34D399]">
              {pick(product.category.nameKm, product.category.nameEn)}
            </span>
            {product.brand && (
              <span className="rounded-lg border border-white/10 bg-[#14221B] px-2.5 py-1 text-white">
                {product.brand.name}
              </span>
            )}
            <span className="text-[#A7B5AC]">
              {t.shop.sku}: <strong className="text-white">{product.sku}</strong>
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold text-white">{name}</h1>
          {shortDesc && <p className="mt-3 text-base leading-relaxed text-[#A7B5AC]">{shortDesc}</p>}

          <div className="mt-6 rounded-2xl border border-[#10B981]/25 bg-[#14221B] p-5">
            {isInquiryPrice ? (
              <>
                <div className="text-3xl font-extrabold text-[#34D399]">
                  {t.shop.contactForPrice}
                </div>
                <p className="mt-1.5 text-sm text-[#A7B5AC]">{t.shop.inquireToOrder}</p>
              </>
            ) : (
              <>
                <div className="flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-[#34D399]">
                    {formatPrice(product.effectivePriceUsd)}
                  </span>
                  {hasDiscount && (
                    <span className="text-lg text-[#A7B5AC] line-through">
                      {formatPrice(product.regularPriceUsd)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-[#A7B5AC]">
                  {dual.usd} • {dual.khr}
                </p>
              </>
            )}
            <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              <CheckCircle2 className={`h-4 w-4 ${outOfStock ? 'text-red-400' : 'text-[#10B981]'}`} />
              {outOfStock
                ? t.shop.outOfStock
                : `${t.shop.inStock} (${product.stockQuantity})`}
            </p>
          </div>

          {isInquiryPrice ? (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                <MessageCircle className="h-4 w-4" />
                {t.buttons.telegram}
              </a>
              <a
                href={`tel:${settings.phone}`}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#10B981]/50 bg-[#064E3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#10B981] hover:text-[#050B08]"
              >
                <Phone className="h-4 w-4" />
                {t.buttons.callNow} ({settings.phone})
              </a>
            </div>
          ) : (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#101A15]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-lg font-bold text-white"
                >
                  -
                </button>
                <span className="min-w-10 text-center text-sm font-bold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stockQuantity), q + 1))}
                  className="px-3.5 py-2.5 text-lg font-bold text-white"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => void handleAdd(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399] disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" />
                {t.buttons.addToCart}
              </button>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => void handleAdd(true)}
                className="rounded-xl border border-[#10B981]/50 bg-[#064E3B] px-5 py-3 text-sm font-bold text-white hover:bg-[#10B981] hover:text-[#050B08] disabled:opacity-40"
              >
                {t.buttons.buyNow}
              </button>
            </div>
          )}

          {warranty && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-[#10B981]/20 bg-[#101A15] p-4">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-[#34D399]" />
              <div>
                <h3 className="text-sm font-bold text-white">{t.shop.warranty}</h3>
                <p className="mt-1 text-sm text-[#A7B5AC]">{warranty}</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description & Technical Specs */}
      <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="ios-card rounded-[24px] p-6 lg:col-span-6">
          <h2 className="text-xl font-bold text-white">{t.shop.specifications}</h2>
          {product.specifications.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {product.specifications.map((spec) => (
                <div
                  key={spec.id}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#08100C]/80 p-3.5"
                >
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#064E3B]/70">
                    {specIcon(spec.specKeyEn)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#A7B5AC]">
                      {pick(spec.specKeyKm, spec.specKeyEn)}
                    </p>
                    <p className="mt-0.5 text-sm font-bold text-white">
                      {pick(spec.specValueKm, spec.specValueEn)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#A7B5AC]">{t.shop.noSpecs}</p>
          )}
        </div>

        <div className="ios-card rounded-[24px] p-6 lg:col-span-6">
          <h2 className="text-xl font-bold text-white">{t.home.reviewsTitle}</h2>
          {reviews.length > 0 ? (
            <div className="mt-4 space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#14221B] p-4">
                  <div className="flex items-center gap-1 text-[#34D399]">
                    {Array.from({ length: r.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-white">{r.comment}</p>
                  <p className="mt-2 text-xs text-[#A7B5AC]">{r.customerName}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#A7B5AC]">{t.home.reviewsEmpty}</p>
          )}
          {description && (
            <div className="mt-6 border-t border-white/10 pt-5 text-sm leading-relaxed text-[#A7B5AC] whitespace-pre-line">
              {description}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-6 text-2xl font-extrabold text-white">{t.shop.relatedProducts}</h2>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Action Bar */}
      <div className="no-print fixed bottom-20 left-3 right-3 z-20 flex items-center justify-between gap-3 rounded-full ios-dock px-4 py-2.5 md:hidden">
        <div className="min-w-0">
          <p className="truncate text-xs font-bold text-white">{name}</p>
          <p className="text-sm font-extrabold text-[#34D399]">
            {isInquiryPrice ? t.shop.contactForPrice : formatPrice(product.effectivePriceUsd)}
          </p>
        </div>
        {isInquiryPrice ? (
          <a
            href={settings.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ios-press inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08]"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            Telegram
          </a>
        ) : (
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => void handleAdd(false)}
            className="ios-press inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08] disabled:opacity-40"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            {outOfStock ? t.shop.outOfStock : t.buttons.addToCart}
          </button>
        )}
      </div>

      {/* Fullscreen Lightbox Gallery Modal */}
      {lightboxOpen && activeImage && (
        <div
          className="no-print fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={() => {
            setLightboxOpen(false);
            setZoomed(false);
          }}
        >
          <div
            className="mb-3 flex w-full max-w-5xl items-center justify-between gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-xs font-bold text-white/90">
              {name} ({selectedImg + 1} / {product.images.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:border-[#10B981]"
                aria-label={zoomed ? 'Zoom out' : 'Zoom in'}
              >
                {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                className="rounded-full border border-white/20 bg-white/10 p-2 text-white hover:border-[#10B981]"
                aria-label="Close lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            className="relative flex max-h-[75vh] w-full max-w-5xl flex-1 items-center justify-center overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={activeImage}
              alt={name}
              onClick={() => setZoomed((z) => !z)}
              className={`max-h-[72vh] rounded-2xl object-contain transition-transform duration-300 ${
                zoomed ? 'scale-150 cursor-zoom-out' : 'cursor-zoom-in'
              }`}
            />

            {product.images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedImg((prev) => (prev - 1 + product.images.length) % product.images.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-3 text-white hover:border-[#10B981]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImg((prev) => (prev + 1) % product.images.length)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/20 bg-black/75 p-3 text-white hover:border-[#10B981]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
