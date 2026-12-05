import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Banknote,
  CheckCircle2,
  Landmark,
  Printer,
  QrCode,
  ShieldAlert,
  Store,
  Zap
} from 'lucide-react';
import { PAYMENT_METHODS, type OrderDTO, type PaymentMethod } from '@vong/shared';
import { EmptyState } from '../components/States';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { formatKhr, formatUsd } from '../lib/format';
import { SeoHead } from '../lib/seo';

interface CheckoutSuccessPayload {
  order: OrderDTO;
  paymentInstructions: { km: string; en: string };
  khqrIntegrationConfigured: boolean;
  qrPayload: string | null;
}

export function CheckoutPage() {
  const { lang, pick, t } = useI18n();
  const { user } = useAuth();
  const { items, summary, refreshCart } = useCart();
  const { currency, formatPrice } = useCurrency();
  const { settings } = useSettings();
  const { notify } = useToast();

  const [customerName, setCustomerName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [locationLink, setLocationLink] = useState('');
  const [notes, setNotes] = useState('');
  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('COD');
  const [paymentReference, setPaymentReference] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<CheckoutSuccessPayload | null>(null);

  useEffect(() => {
    if (!user) return;
    apiRequest<{
      addresses: Array<{
        recipientName: string;
        phone: string;
        addressLine: string;
        locationUrl: string | null;
        isDefault: boolean;
      }>;
    }>('/customers/me')
      .then((profile) => {
        const def = profile.addresses.find((a) => a.isDefault) ?? profile.addresses[0];
        if (def) {
          setCustomerName((prev) => prev || def.recipientName);
          setPhone((prev) => prev || def.phone);
          setDeliveryAddress((prev) => prev || def.addressLine);
          setLocationLink((prev) => prev || def.locationUrl || '');
        }
      })
      .catch(() => undefined);
  }, [user]);

  const handleApplyCoupon = async () => {
    await refreshCart(couponCode.trim() || undefined);
    notify(lang === 'km' ? 'បានពិនិត្យកូដបញ្ចុះតម្លៃ' : 'Coupon checked against server pricing', 'info');
  };

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = await apiRequest<CheckoutSuccessPayload>('/orders', {
        method: 'POST',
        body: {
          customerName,
          phone,
          deliveryAddress,
          locationLink: locationLink.trim() || undefined,
          notes: notes.trim() || undefined,
          paymentMethod,
          couponCode: couponCode.trim() || undefined,
          currency,
          paymentReference: paymentReference.trim() || undefined
        }
      });
      setResult(payload);
      await refreshCart();
      notify(`${payload.order.orderNumber}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    const { order, paymentInstructions, qrPayload } = result;
    return (
      <div className="mx-auto max-w-3xl px-4 py-12">
        <div className="print-only rounded-3xl border border-[#10B981]/35 bg-[#101A15] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-[#34D399]">
                <CheckCircle2 className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  {settings.businessName}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold text-white">{order.orderNumber}</h1>
              <p className="mt-1 text-xs text-[#A7B5AC]">
                {order.customerName} • {order.phone}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              {t.buttons.printReceipt}
            </button>
          </div>

          <div className="mt-5 rounded-xl border border-[#10B981]/25 bg-[#14221B] p-4 text-sm">
            <p className="font-bold text-[#34D399]">{t.paymentMethods[order.payment?.method ?? 'COD']}</p>
            <p className="mt-1 text-[#A7B5AC]">{pick(paymentInstructions.km, paymentInstructions.en)}</p>
            {order.payment && (
              <p className="mt-2 text-xs text-white">
                {lang === 'km' ? 'ស្ថានភាពទូទាត់' : 'Payment Status'}:{' '}
                <strong>{t.paymentStatuses[order.payment.status]}</strong>
              </p>
            )}
            {qrPayload && (
              <pre className="mt-3 overflow-x-auto rounded-lg bg-[#050B08] p-3 text-xs text-[#34D399]">
                {qrPayload}
              </pre>
            )}
          </div>

          <div className="mt-5 divide-y divide-white/10 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-2.5">
                <span>
                  {pick(item.productNameKm, item.productNameEn)} × {item.quantity}
                </span>
                <span className="font-semibold text-white">{formatUsd(item.lineTotalUsd)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-1 border-t border-white/10 pt-4 text-sm">
            <div className="flex justify-between text-[#A7B5AC]">
              <span>Subtotal</span>
              <span>{formatUsd(order.subtotalUsd)}</span>
            </div>
            {order.discountUsd > 0 && (
              <div className="flex justify-between text-[#34D399]">
                <span>Discount</span>
                <span>-{formatUsd(order.discountUsd)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#A7B5AC]">
              <span>Delivery</span>
              <span>{formatUsd(order.deliveryFeeUsd)}</span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-[#34D399]">
              <span>Total</span>
              <span>
                {formatUsd(order.totalUsd)} ({formatKhr(order.totalKhr)})
              </span>
            </div>
          </div>

          <div className="no-print mt-6 flex gap-3">
            <Link
              to="/orders"
              className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#050B08]"
            >
              {t.nav.orders}
            </Link>
            <Link
              to="/shop"
              className="rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t.hero.ctaShop}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <EmptyState
          title={lang === 'km' ? 'កន្ត្រកទំនិញទទេ' : 'Cart is empty'}
          action={
            <Link to="/shop" className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#050B08]">
              {t.hero.ctaShop}
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <SeoHead
        title={t.buttons.placeOrder}
        description="Checkout - VONG ELECTRONICS Cambodia"
        canonicalPath="/checkout"
      />
      <h1 className="mb-8 text-3xl font-extrabold text-white">{t.buttons.placeOrder}</h1>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="ios-card space-y-6 rounded-[28px] p-6 sm:p-7 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
                {lang === 'km' ? 'ឈ្មោះអតិថិជន *' : 'Customer Name *'}
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="ios-input w-full px-4 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
                {lang === 'km' ? 'លេខទូរស័ព្ទ *' : 'Phone Number *'}
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="ios-input w-full px-4 py-2.5 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'អាសយដ្ឋានដឹកជញ្ជូន *' : 'Delivery Address *'}
            </label>
            <textarea
              rows={3}
              required
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'តំណភ្ជាប់ទីតាំង Google Maps (ស្រេចចិត្ត)' : 'Location Link (Optional)'}
            </label>
            <input
              type="url"
              value={locationLink}
              onChange={(e) => setLocationLink(e.target.value)}
              placeholder="https://maps.app.goo.gl/..."
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-2.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'វិធីបង់ប្រាក់ *' : 'Payment Method *'}
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PAYMENT_METHODS.map((pm) => {
                const selected = paymentMethod === pm;
                const PmIcon =
                  pm === 'COD'
                    ? Banknote
                    : pm === 'PAY_AT_STORE'
                      ? Store
                      : pm === 'ABA_TRANSFER'
                        ? Landmark
                        : QrCode;
                return (
                  <label
                    key={pm}
                    className={`ios-press flex cursor-pointer items-center gap-3 rounded-2xl border p-3.5 text-sm transition ${
                      selected
                        ? 'border-[#10B981] bg-[#064E3B] text-white shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                        : 'border-white/10 bg-[#08100C]/85 text-[#A7B5AC] hover:border-[#10B981]/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={selected}
                      onChange={() => setPaymentMethod(pm)}
                      className="sr-only"
                    />
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        selected ? 'bg-[#10B981] text-[#050B08]' : 'bg-[#101A15] text-[#34D399]'
                      }`}
                    >
                      <PmIcon className="h-4 w-4" />
                    </div>
                    <span className="font-bold">{t.paymentMethods[pm]}</span>
                  </label>
                );
              })}
            </div>

            {(paymentMethod === 'ABA_TRANSFER' || paymentMethod === 'KHQR_BAKONG') && (
              <div className="mt-4 space-y-3 rounded-2xl border border-[#10B981]/30 bg-[#14221B] p-4 text-xs">
                <div className="flex items-start gap-2 text-[#34D399]">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    {lang === 'km'
                      ? 'ការបង់ប្រាក់តាមផ្ទេរធនាគារ ឬ KHQR នឹងត្រូវផ្ទៀងផ្ទាត់ដោយហាងជាមុនសិន។'
                      : 'Bank transfers and KHQR payments require server or staff verification before marking Paid.'}
                  </span>
                </div>
                {paymentMethod === 'ABA_TRANSFER' && settings.abaConfigured && (
                  <p className="text-white">
                    ABA: {settings.abaAccountName} — <strong>{settings.abaAccountNumber}</strong>
                  </p>
                )}
                {paymentMethod === 'KHQR_BAKONG' && settings.bakongAccountId && (
                  <p className="text-white">Bakong ID: {settings.bakongAccountId}</p>
                )}
                <input
                  type="text"
                  value={paymentReference}
                  onChange={(e) => setPaymentReference(e.target.value)}
                  placeholder={
                    lang === 'km' ? 'លេខយោងផ្ទេរប្រាក់ (ប្រសិនបើមាន)' : 'Transfer Reference ID (optional)'
                  }
                  className="ios-input w-full px-3 py-2 text-sm text-white"
                />
              </div>
            )}
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'កំណត់ចំណាំបន្ថែម' : 'Order Notes'}
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="ios-card rounded-[28px] p-6">
            <h2 className="text-lg font-bold text-white">
              {lang === 'km' ? 'ទំនិញក្នុងកន្ត្រក' : 'Items'}
            </h2>
            <div className="mt-4 space-y-3 divide-y divide-white/10 text-sm">
              {items.map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 pt-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#08100C]">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#34D399]/60">
                          <Zap className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <span className="truncate text-white">
                      {pick(item.nameKm, item.nameEn)} × {item.quantity}
                    </span>
                  </div>
                  <span className="shrink-0 font-semibold text-[#34D399]">
                    {formatPrice(item.lineTotalUsd)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 flex gap-2 border-t border-white/10 pt-4">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder={lang === 'km' ? 'កូដបញ្ចុះតម្លៃ' : 'Discount code'}
                className="ios-input flex-1 px-3 py-2 text-sm text-white uppercase"
              />
              <button
                type="button"
                onClick={() => void handleApplyCoupon()}
                className="ios-press rounded-full border border-[#10B981]/40 px-4 py-2 text-xs font-bold text-[#34D399]"
              >
                Apply
              </button>
            </div>

            <div className="mt-4 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between text-[#A7B5AC]">
                <span>Subtotal</span>
                <span>{formatPrice(summary.subtotalUsd)}</span>
              </div>
              {summary.discountUsd > 0 && (
                <div className="flex justify-between text-[#34D399]">
                  <span>Discount</span>
                  <span>-{formatPrice(summary.discountUsd)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#A7B5AC]">
                <span>Delivery</span>
                <span>{formatPrice(summary.deliveryFeeUsd)}</span>
              </div>
              <div className="flex justify-between pt-2 text-lg font-extrabold text-[#34D399]">
                <span>Total</span>
                <span>{formatPrice(summary.totalUsd)}</span>
              </div>
              <p className="text-right text-xs text-[#A7B5AC]">
                {formatUsd(summary.totalUsd)} • {formatKhr(summary.totalKhr)}
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="ios-press mt-6 w-full rounded-full bg-[#10B981] py-3.5 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399] disabled:opacity-50"
            >
              {submitting ? t.common.loading : t.buttons.placeOrder}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
