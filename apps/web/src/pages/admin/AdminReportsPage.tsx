import { useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { LoadingSkeleton } from '../../components/States';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatUsd } from '../../lib/format';

interface ReportsOverview {
  sales: { dailyUsd: number; weeklyUsd: number; monthlyUsd: number; totalOrdersCount: number };
  repairRevenue: { completedCount: number; activeCount: number; totalRevenueUsd: number };
  productPerformance: Array<{ productId: string; sku: string; nameKm: string; nameEn: string; unitsSold: number; revenueUsd: number }>;
  inventoryReport: Array<{ sku: string; nameKm: string; nameEn: string; quantity: number; lowStockThreshold: number; isLowStock: boolean; unitPriceUsd: number }>;
  customerReport: Array<{ id: string; fullName: string; phone: string; ordersCount: number; totalSpentUsd: number; repairsCount: number }>;
}

export function AdminReportsPage() {
  const { lang, pick } = useI18n();
  const [data, setData] = useState<ReportsOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiRequest<ReportsOverview>('/reports/overview')
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  const exportCsv = () => {
    if (!data) return;
    const rows = [
      ['SKU', 'Product', 'Units Sold', 'Revenue USD'],
      ...data.productPerformance.map((p) => [p.sku, p.nameEn, String(p.unitsSold), String(p.revenueUsd)])
    ];
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vong-electronics-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading || !data) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-8">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'របាយការណ៍លក់ និងប្រតិបត្តិការ' : 'Sales & Operations Reports'}
        </h1>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#10B981]/40 px-4 py-2 text-xs font-bold text-[#34D399]"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08]"
          >
            <Printer className="h-4 w-4" />
            Print Report
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4">
          <p className="text-xs text-[#A7B5AC]">Daily Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{formatUsd(data.sales.dailyUsd)}</p>
        </div>
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4">
          <p className="text-xs text-[#A7B5AC]">Weekly Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-white">{formatUsd(data.sales.weeklyUsd)}</p>
        </div>
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4">
          <p className="text-xs text-[#A7B5AC]">Monthly Sales</p>
          <p className="mt-1 text-2xl font-extrabold text-[#34D399]">{formatUsd(data.sales.monthlyUsd)}</p>
        </div>
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4">
          <p className="text-xs text-[#A7B5AC]">Repair Revenue ({data.repairRevenue.completedCount})</p>
          <p className="mt-1 text-2xl font-extrabold text-[#34D399]">{formatUsd(data.repairRevenue.totalRevenueUsd)}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#101A15] p-5">
        <h2 className="mb-3 text-base font-bold text-[#34D399]">Product Performance</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-xs uppercase text-[#A7B5AC]">
              <tr>
                <th className="py-2">SKU</th>
                <th className="py-2">Product</th>
                <th className="py-2">Units Sold</th>
                <th className="py-2 text-right">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.productPerformance.map((p) => (
                <tr key={p.productId}>
                  <td className="py-2 font-mono text-xs text-[#34D399]">{p.sku}</td>
                  <td className="py-2">{pick(p.nameKm, p.nameEn)}</td>
                  <td className="py-2">{p.unitsSold}</td>
                  <td className="py-2 text-right font-bold">{formatUsd(p.revenueUsd)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#101A15] p-5">
          <h2 className="mb-3 text-base font-bold text-[#34D399]">Inventory Status Report</h2>
          <div className="space-y-2 text-xs">
            {data.inventoryReport.map((inv) => (
              <div key={inv.sku} className="flex items-center justify-between border-b border-white/5 py-1.5">
                <span>{inv.sku} — {pick(inv.nameKm, inv.nameEn)}</span>
                <span className={inv.isLowStock ? 'font-bold text-red-400' : 'text-[#34D399]'}>
                  {inv.quantity} left
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101A15] p-5">
          <h2 className="mb-3 text-base font-bold text-[#34D399]">Top Customers Report</h2>
          <div className="space-y-2 text-xs">
            {data.customerReport.slice(0, 15).map((c) => (
              <div key={c.id} className="flex items-center justify-between border-b border-white/5 py-1.5">
                <span>{c.fullName} ({c.phone})</span>
                <span className="text-[#34D399]">
                  {c.ordersCount} orders ({formatUsd(c.totalSpentUsd)}) • {c.repairsCount} repairs
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
