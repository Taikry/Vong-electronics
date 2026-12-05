import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Printer, Search } from 'lucide-react';
import type { OrderDTO } from '@vong/shared';
import { EmptyState, LoadingSkeleton } from '../components/States';
import { useAuth } from '../contexts/AuthContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { formatDateTime, formatKhr, formatUsd } from '../lib/format';
import { SeoHead } from '../lib/seo';

export function OrderHistoryPage() {
  const { lang, pick, t } = useI18n();
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const { notify } = useToast();

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [loading, setLoading] = useState(Boolean(user));
  const [lookupNumber, setLookupNumber] = useState('');
  const [lookupPhone, setLookupPhone] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderDTO | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    apiRequest<OrderDTO[]>('/orders/my')
      .then((res) => setOrders(res))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, [user]);

  const handleGuestLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const order = await apiRequest<OrderDTO>(
        `/orders/${encodeURIComponent(lookupNumber.trim())}?phone=${encodeURIComponent(lookupPhone.trim())}`
      );
      setSelectedOrder(order);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10">
      <SeoHead
        title={t.nav.orders}
        description="Order History - VONG ELECTRONICS"
        canonicalPath="/orders"
      />

      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-extrabold text-white">{t.nav.orders}</h1>
        {!user && (
          <Link to="/login" className="text-sm font-bold text-[#34D399] hover:underline">
            {t.nav.login} →
          </Link>
        )}
      </div>

      {/* Guest / Reference Lookup */}
      <form
        onSubmit={handleGuestLookup}
        className="no-print ios-card grid grid-cols-1 gap-3 rounded-[24px] p-5 sm:grid-cols-12"
      >
        <div className="sm:col-span-5">
          <label htmlFor="order-lookup-number" className="sr-only">Order Number</label>
          <input
            id="order-lookup-number"
            name="orderNumber"
            type="text"
            required
            value={lookupNumber}
            onChange={(e) => setLookupNumber(e.target.value)}
            placeholder="VE-ORD-..."
            className="ios-input w-full px-4 py-2.5 text-sm text-white"
          />
        </div>
        <div className="sm:col-span-4">
          <label htmlFor="order-lookup-phone" className="sr-only">Phone Number</label>
          <input
            id="order-lookup-phone"
            name="phone"
            type="tel"
            required
            value={lookupPhone}
            onChange={(e) => setLookupPhone(e.target.value)}
            placeholder={lang === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
            className="ios-input w-full px-4 py-2.5 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="ios-press inline-flex items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-bold text-[#050B08] sm:col-span-3"
        >
          <Search className="h-4 w-4" />
          {t.buttons.checkStatus}
        </button>
      </form>

      {selectedOrder && (
        <div className="print-only rounded-2xl border border-[#10B981]/40 bg-[#14221B] p-6">
          <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#34D399]">{selectedOrder.orderNumber}</h2>
              <p className="text-xs text-[#A7B5AC]">
                {selectedOrder.customerName} • {selectedOrder.phone} •{' '}
                {formatDateTime(selectedOrder.createdAt, lang)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="no-print inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <Printer className="h-4 w-4" />
              {t.buttons.printReceipt}
            </button>
          </div>
          <div className="mt-4 divide-y divide-white/10 text-sm">
            {selectedOrder.items.map((item) => (
              <div key={item.id} className="flex justify-between py-2">
                <span>
                  {pick(item.productNameKm, item.productNameEn)} × {item.quantity}
                </span>
                <span>{formatUsd(item.lineTotalUsd)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-4 text-sm">
            <span>
              {t.orderStatuses[selectedOrder.status]} •{' '}
              {selectedOrder.payment ? t.paymentStatuses[selectedOrder.payment.status] : ''}
            </span>
            <strong className="text-[#34D399]">
              {formatUsd(selectedOrder.totalUsd)} ({formatKhr(selectedOrder.totalKhr)})
            </strong>
          </div>
        </div>
      )}

      {user && (
        <div className="no-print space-y-4">
          {loading ? (
            <LoadingSkeleton rows={4} />
          ) : orders.length === 0 ? (
            <EmptyState
              title={lang === 'km' ? 'មិនទាន់មានប្រវត្តិបញ្ជាទិញទេ' : 'No orders yet'}
              action={
                <Link to="/shop" className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#050B08]">
                  {t.hero.ctaShop}
                </Link>
              }
            />
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#10B981]/15 bg-[#101A15] p-5"
              >
                <div>
                  <p className="font-extrabold text-[#34D399]">{ord.orderNumber}</p>
                  <p className="mt-1 text-xs text-[#A7B5AC]">
                    {formatDateTime(ord.createdAt, lang)} • {ord.items.length} item(s)
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-lg bg-[#064E3B] px-3 py-1 text-xs font-bold text-[#34D399]">
                    {t.orderStatuses[ord.status]}
                  </span>
                  <span className="font-bold text-white">{formatPrice(ord.totalUsd)}</span>
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-white hover:border-[#10B981]"
                  >
                    Receipt
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
