import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  Phone,
  ShoppingCart,
  X,
  Zap
} from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';

interface ProductQuickViewModalProps {
  product: ProductDTO | null;
  onClose: () => void;
}

export function ProductQuickViewModal({ product, onClose }: ProductQuickViewModalProps) {
  const { pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();
  const { settings } = useSettings();
  const { addItem } = useCart();
  const { notify } = useToast();

  const [imgIdx, setImgIdx] = useState(0);

  useEffect(() => {
    setImgIdx(0);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && product.images.length > 1) {
        setImgIdx((prev) => (prev + 1) % product.images.length);
      }
      if (e.key === 'ArrowLeft' && product.images.length > 1) {
        setImgIdx((prev) => (prev - 1 + product.images.length) % product.images.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const name = pick(product.nameKm, product.nameEn);
  const shortDesc = pick(product.shortDescKm, product.shortDescEn);
  const categoryName = pick(product.category.nameKm, product.category.nameEn);
  const images = product.images;
  const activeUrl = images[imgIdx]?.url;
  const isInquiryPrice = product.effectivePriceUsd <= 0;
  const hasDiscount =
    product.salePriceUsd !== null && product.salePriceUsd < product.regularPriceUsd;
  const dual = formatBoth(product.effectivePriceUsd);
  const outOfStock = product.stockQuantity <= 0;

  const handleAdd = async () => {
    try {
      await addItem(product.id, 1);
      notify(`${name} — ${t.buttons.addToCart}`, 'success');
      onClose();
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={name}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="ios-card ev-glow-rim relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-[28px] bg-[#0B1510]/98 p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Quick View"
          className="ios-press absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#050B08]/85 text-white hover:border-[#10B981] hover:text-[#34D399]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Multi-photo Gallery */}
          <div className="md:col-span-6">
            <div className="relative overflow-hidden rounded-[22px] border border-white/10 bg-gradient-to-b from-[#172920] to-[#08100C] p-2">
              <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] bg-[#060E0A]">
                {activeUrl ? (
                  <img src={activeUrl} alt={name} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#10B981]/50">
                    <Zap className="h-12 w-12" />
                  </div>
                )}

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setImgIdx((prev) => (prev - 1 + images.length) % images.length)}
                      aria-label="Previous photo"
                      className="ios-press absolute left-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#050B08]/80 p-2 text-white backdrop-blur-md hover:border-[#10B981]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setImgIdx((prev) => (prev + 1) % images.length)}
                      aria-label="Next photo"
                      className="ios-press absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#050B08]/80 p-2 text-white backdrop-blur-md hover:border-[#10B981]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <span className="absolute bottom-2.5 right-2.5 rounded-full border border-white/15 bg-[#050B08]/80 px-2.5 py-0.5 text-[11px] font-bold text-[#34D399] backdrop-blur-md">
                      {imgIdx + 1} / {images.length}
                    </span>
                  </>
                )}
              </div>
            </div>

            {images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setImgIdx(idx)}
                    className={`h-14 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      imgIdx === idx
                        ? 'border-[#10B981] opacity-100'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Specs */}
          <div className="flex flex-col md:col-span-6">
            <div className="flex flex-wrap items-center gap-2 pr-8 text-xs">
              <span className="rounded-full bg-[#064E3B] px-2.5 py-0.5 font-bold text-[#34D399]">
                {categoryName}
              </span>
              {product.brand && (
                <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 font-semibold text-white">
                  {product.brand.name}
                </span>
              )}
              <span className="text-[#A7B5AC]">{product.sku}</span>
            </div>

            <h2 className="mt-2.5 text-xl font-extrabold text-white sm:text-2xl">{name}</h2>
            {shortDesc && <p className="mt-2 text-sm leading-relaxed text-[#A7B5AC]">{shortDesc}</p>}

            <div className="mt-4 rounded-2xl border border-[#10B981]/25 bg-[#122019] p-4">
              {isInquiryPrice ? (
                <>
                  <div className="text-2xl font-extrabold text-[#34D399]">
                    {t.shop.contactForPrice}
                  </div>
                  <p className="mt-1 text-xs text-[#A7B5AC]">{t.shop.inquireToOrder}</p>
                </>
              ) : (
                <>
                  <div className="flex items-baseline gap-2.5">
                    <span className="text-2xl font-extrabold text-[#34D399]">
                      {formatPrice(product.effectivePriceUsd)}
                    </span>
                    {hasDiscount && (
                      <span className="text-sm text-[#A7B5AC] line-through">
                        {formatPrice(product.regularPriceUsd)}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[#A7B5AC]">
                    {dual.usd} • {dual.khr}
                  </p>
                </>
              )}
              <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-white">
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${outOfStock ? 'text-red-400' : 'text-[#10B981]'}`}
                />
                {outOfStock ? t.shop.outOfStock : `${t.shop.inStock} (${product.stockQuantity})`}
              </p>
            </div>

            {product.specifications.length > 0 && (
              <div className="mt-4 rounded-2xl border border-white/10 bg-[#08100C]/80 p-3.5">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#34D399]">
                  {t.shop.specifications}
                </p>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                  {product.specifications.map((s) => (
                    <div key={s.id} className="border-b border-white/5 pb-1.5">
                      <dt className="text-[#A7B5AC]">{pick(s.specKeyKm, s.specKeyEn)}</dt>
                      <dd className="font-semibold text-white">
                        {pick(s.specValueKm, s.specValueEn)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            <div className="mt-auto flex flex-wrap gap-2.5 pt-5">
              {isInquiryPrice ? (
                <>
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ios-press inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Telegram
                  </a>
                  <a
                    href={`tel:${settings.phone}`}
                    className="ios-press inline-flex items-center justify-center gap-2 rounded-full border border-[#10B981]/45 bg-[#064E3B] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#10B981] hover:text-[#050B08]"
                  >
                    <Phone className="h-4 w-4" />
                    {settings.phone}
                  </a>
                </>
              ) : (
                <button
                  type="button"
                  disabled={outOfStock}
                  onClick={() => void handleAdd()}
                  className="ios-press inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399] disabled:opacity-40"
                >
                  <ShoppingCart className="h-4 w-4" />
                  {outOfStock ? t.shop.outOfStock : t.buttons.addToCart}
                </button>
              )}

              <Link
                to={`/products/${product.slug}`}
                onClick={onClose}
                className="ios-press inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-4 py-2.5 text-sm font-semibold text-white hover:border-[#10B981]"
              >
                {t.shop.viewDetails}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
