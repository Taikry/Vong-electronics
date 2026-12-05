import { useEffect, useState } from 'react';
import { Printer, ShieldCheck } from 'lucide-react';
import { ORDER_STATUSES, type OrderDTO, type OrderStatus } from '@vong/shared';
import { LoadingSkeleton } from '../../components/States';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatDateTime, formatKhr, formatUsd } from '../../lib/format';

export function AdminOrdersPage() {
  const { lang, pick, t } = useI18n();
  const { hasPermission } = useAuth();
  const { notify } = useToast();
  const canWrite = hasPermission('orders:write');
  const canVerifyPayment = hasPermission('payments:verify');

  const [orders, setOrders] = useState<OrderDTO[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<OrderDTO | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const q = statusFilter ? `?status=${statusFilter}` : '';
      const list = await apiRequest<OrderDTO[]>(`/admin/orders${q}`);
      setOrders(list);
      if (selected) {
        setSelected(list.find((o) => o.id === selected.id) ?? null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [statusFilter]);

  const updateOrderStatus = async (orderId: string, orderStatus: OrderStatus) => {
    try {
      await apiRequest(`/admin/orders/${orderId}`, {
        method: 'PATCH',
        body: { orderStatus }
      });
      await load();
      notify('Order status updated', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed', 'error');
    }
  };

  const verifyPayment = async (orderId: string, status: 'PAID' | 'FAILED') => {
    try {
      await apiRequest(`/payments/admin/${orderId}/verify`, {
        method: 'POST',
        body: { status }
      });
      await load();
      notify(`Payment marked ${status}`, 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Verification failed', 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'គ្រប់គ្រងការបញ្ជាទិញ' : 'Order Management'}
        </h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-white/15 bg-[#101A15] px-4 py-2 text-sm text-white"
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((st) => (
            <option key={st} value={st}>
              {t.orderStatuses[st]}
            </option>
          ))}
        </select>
      </div>

      <div className="no-print overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">Order #</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Order Status</th>
              <th className="px-4 py-3 text-right">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-white/[0.02]">
                <td className="px-4 py-3 font-mono text-xs text-[#34D399]">{o.orderNumber}</td>
                <td className="px-4 py-3">
                  <div className="font-semibold text-white">{o.customerName}</div>
                  <div className="text-xs text-[#A7B5AC]">{o.phone}</div>
                </td>
                <td className="px-4 py-3 font-bold text-white">{formatUsd(o.totalUsd)}</td>
                <td className="px-4 py-3 text-xs">
                  <div>{o.payment ? t.paymentMethods[o.payment.method] : '-'}</div>
                  <div className="text-[#34D399]">
                    {o.payment ? t.paymentStatuses[o.payment.status] : ''}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {canWrite ? (
                    <select
                      value={o.status}
                      onChange={(e) => void updateOrderStatus(o.id, e.target.value as OrderStatus)}
                      className="rounded-lg border border-white/15 bg-[#050B08] px-2.5 py-1 text-xs text-white"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {t.orderStatuses[st]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <span>{t.orderStatuses[o.status]}</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => setSelected(o)}
                    className="rounded-lg border border-[#10B981]/40 px-3 py-1 text-xs font-bold text-[#34D399]"
                  >
                    View / Print
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="print-only rounded-2xl border border-[#10B981]/30 bg-[#101A15] p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-[#34D399]">{selected.orderNumber}</h2>
              <p className="text-xs text-[#A7B5AC]">
                {selected.customerName} • {selected.phone} • {formatDateTime(selected.createdAt, lang)}
              </p>
              <p className="mt-1 text-xs text-white">{selected.deliveryAddress}</p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              {canVerifyPayment && selected.payment && selected.payment.status !== 'PAID' && (
                <button
                  type="button"
                  onClick={() => void verifyPayment(selected.id, 'PAID')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-extrabold text-[#050B08]"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Verify & Mark Paid
                </button>
              )}
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-white"
              >
                <Printer className="h-4 w-4" />
                {t.buttons.printReceipt}
              </button>
            </div>
          </div>

          <div className="mt-4 divide-y divide-white/10 text-sm">
            {selected.items.map((item) => (
              <div key={item.id} className="flex justify-between py-2">
                <span>
                  {pick(item.productNameKm, item.productNameEn)} × {item.quantity}
                </span>
                <span>{formatUsd(item.lineTotalUsd)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap justify-between gap-4 border-t border-white/10 pt-4 text-sm">
            <span className="text-[#A7B5AC]">
              Payment: {selected.payment?.method} ({selected.payment?.status})
              {selected.payment?.reference ? ` • Ref: ${selected.payment.reference}` : ''}
            </span>
            <strong className="text-lg text-[#34D399]">
              {formatUsd(selected.totalUsd)} ({formatKhr(selected.totalKhr)})
            </strong>
          </div>
        </div>
      )}
    </div>
  );
}
