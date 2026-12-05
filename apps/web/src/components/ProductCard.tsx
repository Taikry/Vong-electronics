import { Link } from 'react-router-dom';
import { Eye, Images, MessageCircle, Scale, ShoppingCart, Zap } from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';

interface ProductCardProps {
  product: ProductDTO;
  onQuickView?: (product: ProductDTO) => void;
  isCompared?: boolean;
  onToggleCompare?: (product: ProductDTO) => void;
}

export function ProductCard({
  product,
  onQuickView,
  isCompared = false,
  onToggleCompare
}: ProductCardProps) {
  const { lang, pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();
  const { settings } = useSettings();
  const { addItem } = useCart();
  const { notify } = useToast();

  const name = pick(product.nameKm, product.nameEn);
  const categoryName = pick(product.category.nameKm, product.category.nameEn);
  const primaryImage = product.images[0]?.url;
  const photoCount = product.images.length;
  const hasDiscount =
    product.salePriceUsd !== null && product.salePriceUsd < product.regularPriceUsd;
  const isInquiryPrice = product.effectivePriceUsd <= 0;
  const dual = formatBoth(product.effectivePriceUsd);
  const outOfStock = product.stockQuantity <= 0;

  // Color-coded technical highlight pills
  const specPills = product.specifications
    .filter((s) => !s.specKeyEn.toLowerCase().includes('model'))
    .slice(0, 3)
    .map((s) => {
      const key = s.specKeyEn.toLowerCase();
      const tone =
        key.includes('motor') || key.includes('watt')
          ? 'border-amber-400/35 bg-amber-500/12 text-amber-300'
          : key.includes('battery') || key.includes('rating') || key.includes('controller')
            ? 'border-cyan-400/35 bg-cyan-500/12 text-cyan-300'
            : 'border-emerald-400/35 bg-emerald-500/12 text-[#34D399]';
      return { val: pick(s.specValueKm, s.specValueEn), tone };
    });

  const handleAdd = async () => {
    try {
      await addItem(product.id, 1);
      notify(`${name} — ${t.buttons.addToCart}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <article className="ios-card group flex flex-col overflow-hidden rounded-[24px] p-3">
      {/* Studio Pedestal Photo Frame */}
      <div className="relative overflow-hidden rounded-[18px] border border-white/10 bg-gradient-to-b from-[#1A2D23] via-[#111E17] to-[#08100C] p-1.5">
        <Link
          to={`/products/${product.slug}`}
          className="relative block aspect-[4/3] overflow-hidden rounded-[14px] bg-[#08100C]"
        >
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[#A7B5AC]">
              <Zap className="h-10 w-10 text-[#10B981]/60" />
              <span className="text-xs tracking-wider uppercase">{product.sku}</span>
            </div>
          )}

          {/* Subtle dark vignette overlay softening light/studio photo edges */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050B08]/55 via-transparent to-[#050B08]/20" />
        </Link>

        {/* Top-left Status Badges */}
        <div className="photo-overlay-light pointer-events-none absolute left-3 top-3 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-2.5 py-0.5 text-[10px] font-extrabold text-[#050B08] shadow">
              SALE
            </span>
          )}
          {product.isFeatured && !hasDiscount && (
            <span className="rounded-full bg-gradient-to-r from-[#10B981] to-[#06B6D4] px-2.5 py-0.5 text-[10px] font-extrabold text-[#04100B] shadow">
              HOT
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur-md ${
              outOfStock
                ? 'border border-red-500/30 bg-red-950/85 text-red-300'
                : product.stockQuantity <= product.lowStockThreshold
                  ? 'border border-amber-500/30 bg-amber-950/85 text-amber-300'
                  : 'border border-cyan-400/25 bg-[#050B08]/80 text-[#34D399]'
            }`}
          >
            {outOfStock ? t.shop.outOfStock : t.shop.inStock}
          </span>
        </div>

        {/* Top-right Action Pills (Quick View + Compare) */}
        {(onQuickView || onToggleCompare) && (
          <div className="photo-overlay-light absolute right-3 top-3 flex items-center gap-1.5">
            {onToggleCompare && (
              <button
                type="button"
                onClick={() => onToggleCompare(product)}
                aria-label={lang === 'km' ? 'ប្រៀបធៀប' : 'Compare'}
                title={lang === 'km' ? 'ប្រៀបធៀបម៉ូដែល' : 'Compare'}
                className={`ios-press inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[10px] font-bold backdrop-blur-md transition ${
                  isCompared
                    ? 'border-[#10B981] bg-[#10B981] text-[#050B08]'
                    : 'border-white/15 bg-[#050B08]/80 text-white hover:border-[#10B981] hover:text-[#34D399]'
                }`}
              >
                <Scale className="h-3 w-3" />
              </button>
            )}
            {onQuickView && (
              <button
                type="button"
                onClick={() => onQuickView(product)}
                aria-label={`${t.shop.quickView}: ${name}`}
                title={t.shop.quickView}
                className="ios-press inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#050B08]/80 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-md transition hover:border-[#10B981] hover:text-[#34D399]"
              >
                <Eye className="h-3 w-3" />
                <span className="hidden sm:inline">{t.shop.quickView}</span>
              </button>
            )}
          </div>
        )}

        {/* Bottom-right Multi-Photo Count Badge */}
        {photoCount > 1 && (
          <span className="photo-overlay-light pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#050B08]/80 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
            <Images className="h-3 w-3 text-[#34D399]" />
            {photoCount}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#A7B5AC]">
          <span className="truncate">{categoryName}</span>
          {product.brand && (
            <span className="shrink-0 font-bold text-[#34D399]">{product.brand.name}</span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="transition-colors group-hover:text-[#34D399]">
          <h3 className="line-clamp-2 text-base font-bold text-white">{name}</h3>
        </Link>

        {/* Color-Coded Spec Chips */}
        {specPills.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {specPills.map((pill, i) => (
              <span
                key={i}
                className={`max-w-[140px] truncate rounded-full border px-2 py-0.5 text-[10px] font-bold ${pill.tone}`}
              >
                {pill.val}
              </span>
            ))}
          </div>
        )}

        <div className="mt-auto pt-3.5">
          {isInquiryPrice ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-cyan-300">
                  {t.shop.contactForPrice}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#A7B5AC]">098578910 • Telegram</p>

              <div className="mt-3 flex gap-2">
                <a
                  href={settings.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ios-press flex flex-1 items-center justify-center gap-1.5 rounded-full border border-cyan-400/45 bg-gradient-to-r from-[#064E3B] to-[#0E7490] px-3 py-2.5 text-xs font-bold text-white transition hover:brightness-110"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-cyan-300" />
                  Telegram
                </a>
                <Link
                  to={`/products/${product.slug}`}
                  className="ios-press flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs font-bold text-white transition hover:border-[#10B981]"
                >
                  {t.shop.viewDetails}
                </Link>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="ev-text-gradient text-xl font-extrabold">
                  {formatPrice(product.effectivePriceUsd)}
                </span>
                {hasDiscount && (
                  <span className="text-sm text-[#A7B5AC] line-through">
                    {formatPrice(product.regularPriceUsd)}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-xs text-[#A7B5AC]">
                {dual.usd} / {dual.khr}
              </p>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAdd}
                className="ios-press ev-btn-gradient mt-3 flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold transition disabled:cursor-not-allowed disabled:bg-[#101A15] disabled:bg-none disabled:text-[#A7B5AC] disabled:shadow-none"
              >
                <ShoppingCart className="h-4 w-4" />
                {outOfStock ? t.shop.outOfStock : t.buttons.addToCart}
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
