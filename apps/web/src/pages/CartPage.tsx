import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { EmptyState } from '../components/States';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { SeoHead } from '../lib/seo';

export function CartPage() {
  const { lang, pick, t } = useI18n();
  const { items, summary, updateQuantity, removeItem } = useCart();
  const { formatPrice, formatBoth } = useCurrency();
  const { notify } = useToast();

  const handleQty = async (productId: string, nextQty: number) => {
    try {
      await updateQuantity(productId, nextQty);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SeoHead
        title={t.nav.cart}
        description="Shopping Cart - VONG ELECTRONICS Cambodia"
        canonicalPath="/cart"
      />

      <h1 className="mb-8 text-3xl font-extrabold text-white">{t.nav.cart}</h1>

      {items.length === 0 ? (
        <EmptyState
          title={lang === 'km' ? 'កន្ត្រកទំនិញរបស់អ្នកនៅទទេ' : 'Your shopping cart is empty'}
          description={
            lang === 'km'
              ? 'សូមស្វែងរកកង់អាគុយ អាគុយ ឬគ្រឿងបន្លាស់នៅក្នុងហាង។'
              : 'Browse our catalog of electric bicycles, batteries, and spare parts.'
          }
          action={
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3 text-sm font-bold text-[#050B08]"
            >
              <ShoppingBag className="h-4 w-4" />
              {t.hero.ctaShop}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-[#101A15]">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-[#A7B5AC]">
                        {item.sku}
                      </div>
                    )}
                  </div>
                  <div>
                    <Link
                      to={`/products/${item.slug}`}
                      className="font-bold text-white hover:text-[#34D399]"
                    >
                      {pick(item.nameKm, item.nameEn)}
                    </Link>
                    <p className="mt-1 text-xs text-[#A7B5AC]">SKU: {item.sku}</p>
                    <p className="mt-1 text-sm font-bold text-[#34D399]">
                      {formatPrice(item.unitPriceUsd)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 sm:justify-end">
                  <div className="inline-flex items-center rounded-xl border border-white/15 bg-[#050B08]">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => void handleQty(item.productId, item.quantity - 1)}
                      className="px-3 py-1.5 font-bold disabled:opacity-30"
                    >
                      -
                    </button>
                    <span className="min-w-8 text-center text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stockQuantity}
                      onClick={() => void handleQty(item.productId, item.quantity + 1)}
                      className="px-3 py-1.5 font-bold disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>

                  <div className="min-w-20 text-right font-bold text-white">
                    {formatPrice(item.lineTotalUsd)}
                  </div>

                  <button
                    type="button"
                    onClick={() => void removeItem(item.productId)}
                    className="rounded-lg p-2 text-red-400 hover:bg-red-950/50"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4">
            <div className="rounded-2xl border border-[#10B981]/25 bg-[#101A15] p-6">
              <h2 className="text-lg font-bold text-white">
                {lang === 'km' ? 'សង្ខេបការបញ្ជាទិញ' : 'Order Summary'}
              </h2>
              <div className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between text-[#A7B5AC]">
                  <span>{lang === 'km' ? 'តម្លៃទំនិញសរុប' : 'Subtotal'}</span>
                  <span className="text-white">{formatPrice(summary.subtotalUsd)}</span>
                </div>
                <div className="flex justify-between text-[#A7B5AC]">
                  <span>{lang === 'km' ? 'ថ្លៃដឹកជញ្ជូន' : 'Delivery Fee'}</span>
                  <span className="text-white">{formatPrice(summary.deliveryFeeUsd)}</span>
                </div>
                <div className="border-t border-white/10 pt-3">
                  <div className="flex justify-between text-lg font-extrabold text-[#34D399]">
                    <span>{lang === 'km' ? 'សរុប' : 'Total'}</span>
                    <span>{formatPrice(summary.totalUsd)}</span>
                  </div>
                  <p className="mt-1 text-right text-xs text-[#A7B5AC]">
                    {formatBoth(summary.totalUsd).usd} • {formatBoth(summary.totalUsd).khr}
                  </p>
                </div>
              </div>

              <Link
                to="/checkout"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] py-3.5 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                {t.buttons.placeOrder}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
