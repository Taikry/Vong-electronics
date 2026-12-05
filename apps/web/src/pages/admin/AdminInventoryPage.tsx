import React, { useEffect, useState } from 'react';
import { ArrowDownUp } from 'lucide-react';
import { LoadingSkeleton } from '../../components/States';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatDateTime } from '../../lib/format';

interface InventoryRow {
  id: string;
  productId: string;
  sku: string;
  nameKm: string;
  nameEn: string;
  quantity: number;
  lowStockThreshold: number;
  isLowStock: boolean;
}

interface MovementRow {
  id: string;
  sku: string;
  productNameKm: string;
  productNameEn: string;
  movementType: string;
  quantityDelta: number;
  quantityAfter: number;
  reason: string;
  actorName: string | null;
  createdAt: string;
}

export function AdminInventoryPage() {
  const { lang, pick } = useI18n();
  const { hasPermission } = useAuth();
  const { notify } = useToast();
  const canWrite = hasPermission('inventory:write');

  const [rows, setRows] = useState<InventoryRow[]>([]);
  const [movements, setMovements] = useState<MovementRow[]>([]);
  const [lowOnly, setLowOnly] = useState(false);
  const [loading, setLoading] = useState(true);

  const [adjustTarget, setAdjustTarget] = useState<InventoryRow | null>(null);
  const [delta, setDelta] = useState('1');
  const [reason, setReason] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const [inv, mov] = await Promise.all([
        apiRequest<InventoryRow[]>(`/inventory?lowStock=${lowOnly}`),
        apiRequest<MovementRow[]>('/inventory/movements')
      ]);
      setRows(inv);
      setMovements(mov);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [lowOnly]);

  const handleAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget) return;
    try {
      await apiRequest('/inventory/adjust', {
        method: 'POST',
        body: {
          productId: adjustTarget.productId,
          quantityDelta: Number(delta),
          reason
        }
      });
      setAdjustTarget(null);
      setReason('');
      await load();
      notify('Stock adjusted', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Adjustment failed', 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'គ្រប់គ្រងស្តុកទំនិញ' : 'Inventory Management'}
        </h1>
        <label className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-[#101A15] px-4 py-2 text-xs font-semibold">
          <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} />
          Low Stock Only
        </label>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Stock</th>
              <th className="px-4 py-3">Alert Level</th>
              {canWrite && <th className="px-4 py-3 text-right">Adjust</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-mono text-xs text-[#34D399]">{r.sku}</td>
                <td className="px-4 py-3 font-medium text-white">{pick(r.nameKm, r.nameEn)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-md px-2 py-0.5 text-xs font-extrabold ${
                      r.isLowStock ? 'bg-red-950 text-red-300' : 'bg-[#064E3B] text-[#34D399]'
                    }`}
                  >
                    {r.quantity}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-[#A7B5AC]">{r.lowStockThreshold}</td>
                {canWrite && (
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setAdjustTarget(r)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#10B981]/40 px-3 py-1 text-xs font-bold text-[#34D399]"
                    >
                      <ArrowDownUp className="h-3.5 w-3.5" />
                      Adjust
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-lg font-bold text-white">Stock Movement History</h2>
        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-[#101A15]">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#14221B] text-[#A7B5AC]">
              <tr>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">SKU</th>
                <th className="px-4 py-2.5">Type</th>
                <th className="px-4 py-2.5">Delta</th>
                <th className="px-4 py-2.5">After</th>
                <th className="px-4 py-2.5">Reason</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movements.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-2.5 text-[#A7B5AC]">{formatDateTime(m.createdAt, lang)}</td>
                  <td className="px-4 py-2.5 font-mono text-[#34D399]">{m.sku}</td>
                  <td className="px-4 py-2.5">{m.movementType}</td>
                  <td className={`px-4 py-2.5 font-bold ${m.quantityDelta > 0 ? 'text-[#34D399]' : 'text-red-400'}`}>
                    {m.quantityDelta > 0 ? `+${m.quantityDelta}` : m.quantityDelta}
                  </td>
                  <td className="px-4 py-2.5 font-bold">{m.quantityAfter}</td>
                  <td className="px-4 py-2.5 text-[#A7B5AC]">{m.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {adjustTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form
            onSubmit={handleAdjust}
            className="w-full max-w-md space-y-4 rounded-2xl border border-[#10B981]/30 bg-[#101A15] p-6"
          >
            <h3 className="text-lg font-bold text-white">Adjust Stock: {adjustTarget.sku}</h3>
            <p className="text-xs text-[#A7B5AC]">Current Quantity: {adjustTarget.quantity}</p>
            <input
              type="number"
              required
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              placeholder="Quantity delta (e.g. 5 or -2)"
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (e.g. Supplier restock / Damaged item)"
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAdjustTarget(null)}
                className="rounded-xl border border-white/15 px-4 py-2 text-xs text-[#A7B5AC]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08]"
              >
                Confirm
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
