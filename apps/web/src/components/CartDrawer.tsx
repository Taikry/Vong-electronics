import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, ShoppingCart, Trash2, X, Zap } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { formatKhr, formatUsd } from '../lib/format';

export function CartDrawer() {
  const { items, summary, itemCount, drawerOpen, closeDrawer, updateQuantity, removeItem } = useCart();
  const { formatPrice } = useCurrency();
  const { lang, pick, t } = useI18n();
  const { notify } = useToast();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, closeDrawer]);

  if (!drawerOpen) return null;

  const handleQty = async (productId: string, qty: number) => {
    try {
      await updateQuantity(productId, qty);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleRemove = async (productId: string) => {
    try {
      await removeItem(productId);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.cart}
      onClick={closeDrawer}
    >
      <motion.aside
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 32 }}
        className="ios-glass flex h-full w-full max-w-md flex-col border-l border-cyan-400/20 bg-[#07110C]/98 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#064E3B] text-[#34D399]">
              <ShoppingCart className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">{t.nav.cart}</h2>
              <p className="text-xs text-[#A7B5AC]">
                {itemCount} {lang === 'km' ? 'មុខទំនិញ' : 'item(s)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close Cart Drawer"
            className="ios-press flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#101A15] text-white hover:border-[#10B981] hover:text-[#34D399]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#10B981]/30 bg-[#064E3B]/40 text-[#34D399]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 text-sm font-bold text-white">
                {lang === 'km' ? 'កន្ត្រកទំនិញរបស់អ្នកទទេ' : 'Your cart is empty'}
              </p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="ios-press mt-4 rounded-full bg-[#10B981] px-5 py-2.5 text-xs font-extrabold text-[#050B08]"
              >
                {t.hero.ctaShop}
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="ios-card flex gap-3 rounded-[20px] p-3"
                >
                  <Link
                    to={`/products/${item.slug}`}
                    onClick={closeDrawer}
                    className="h-18 w-18 shrink-0 overflow-hidden rounded-[14px] border border-white/10 bg-[#08100C]"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={pick(item.nameKm, item.nameEn)}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#34D399]/50">
                        <Zap className="h-5 w-5" />
                      </div>
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={`/products/${item.slug}`}
                        onClick={closeDrawer}
                        className="line-clamp-2 text-xs font-bold text-white hover:text-[#34D399]"
                      >
                        {pick(item.nameKm, item.nameEn)}
                      </Link>
                      <button
                        type="button"
                        onClick={() => void handleRemove(item.productId)}
                        aria-label="Remove item"
                        className="text-[#A7B5AC] hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-white/15 bg-[#050B08]">
                        <button
                          type="button"
                          onClick={() => void handleQty(item.productId, Math.max(1, item.quantity - 1))}
                          className="p-1.5 text-white hover:text-[#34D399]"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            void handleQty(
                              item.productId,
                              Math.min(item.stockQuantity, item.quantity + 1)
                            )
                          }
                          className="p-1.5 text-white hover:text-[#34D399]"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="text-sm font-extrabold text-[#34D399]">
                        {formatPrice(item.lineTotalUsd)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-[#050B08]/85 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-[#A7B5AC]">
                {lang === 'km' ? 'សរុបបណ្តោះអាសន្ន' : 'Subtotal'}
              </span>
              <div className="text-right">
                <p className="text-xl font-extrabold text-[#34D399]">
                  {formatPrice(summary.totalUsd)}
                </p>
                <p className="text-[11px] text-[#A7B5AC]">
                  {formatUsd(summary.totalUsd)} • {formatKhr(summary.totalKhr)}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={closeDrawer}
                className="ios-press flex items-center justify-center rounded-full border border-white/15 bg-white/[0.04] py-3 text-xs font-bold text-white hover:border-[#10B981]"
              >
                {t.nav.cart}
              </Link>
              <Link
                to="/checkout"
                onClick={closeDrawer}
                className="ios-press flex items-center justify-center gap-1.5 rounded-full bg-[#10B981] py-3 text-xs font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                {t.buttons.placeOrder}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </motion.aside>
    </div>
  );
}
