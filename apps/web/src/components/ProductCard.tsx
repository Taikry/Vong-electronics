import { Link } from 'react-router-dom';
import { MessageCircle, ShoppingCart, Zap } from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';

export function ProductCard({ product }: { product: ProductDTO }) {
  const { pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();
  const { addItem } = useCart();
  const { notify } = useToast();

  const name = pick(product.nameKm, product.nameEn);
  const categoryName = pick(product.category.nameKm, product.category.nameEn);
  const primaryImage = product.images[0]?.url;
  const hasDiscount =
    product.salePriceUsd !== null && product.salePriceUsd < product.regularPriceUsd;
  const isInquiryPrice = product.effectivePriceUsd <= 0;
  const dual = formatBoth(product.effectivePriceUsd);
  const outOfStock = product.stockQuantity <= 0;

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
      <Link
        to={`/products/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-[#0B140F]"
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

        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="rounded-full bg-[#10B981] px-2.5 py-0.5 text-[11px] font-bold text-[#050B08]">
              SALE
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md ${
              outOfStock
                ? 'bg-red-950/80 text-red-300 border border-red-500/30'
                : product.stockQuantity <= product.lowStockThreshold
                  ? 'bg-amber-950/80 text-amber-300 border border-amber-500/30'
                  : 'bg-[#050B08]/75 text-[#34D399] border border-white/15'
            }`}
          >
            {outOfStock ? t.shop.outOfStock : t.shop.inStock}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col px-1.5 pt-3.5 pb-1">
        <div className="mb-1 flex items-center justify-between gap-2 text-xs text-[#A7B5AC]">
          <span className="truncate">{categoryName}</span>
          {product.brand && (
            <span className="shrink-0 font-semibold text-[#34D399]">{product.brand.name}</span>
          )}
        </div>

        <Link to={`/products/${product.slug}`} className="transition-colors group-hover:text-[#34D399]">
          <h3 className="line-clamp-2 text-base font-bold text-white">{name}</h3>
        </Link>

        <div className="mt-auto pt-3.5">
          {isInquiryPrice ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-lg font-extrabold text-[#34D399]">
                  {t.shop.contactForPrice}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#A7B5AC]">098578910 • Telegram</p>

              <Link
                to={`/products/${product.slug}`}
                className="ios-press mt-3 flex w-full items-center justify-center gap-2 rounded-full border border-[#10B981]/40 bg-[#064E3B]/70 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#10B981] hover:text-[#050B08]"
              >
                <MessageCircle className="h-4 w-4" />
                {t.buttons.contactUs}
              </Link>
            </>
          ) : (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-xl font-extrabold text-[#34D399]">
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
                className="ios-press mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-bold text-[#050B08] transition hover:bg-[#34D399] disabled:cursor-not-allowed disabled:bg-[#101A15] disabled:text-[#A7B5AC]"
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
