import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
  Wrench
} from 'lucide-react';
import { ErrorState, LoadingSkeleton } from '../../components/States';
import { useCurrency } from '../../contexts/CurrencyContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';

interface DashboardData {
  kpis: {
    totalRevenueUsd: number;
    todaySalesUsd: number;
    monthlySalesUsd: number;
    totalOrders: number;
    pendingOrders: number;
    totalProducts: number;
    lowStockProducts: number;
    totalCustomers: number;
    pendingRepairs: number;
    completedRepairs: number;
  };
  charts: {
    dailySales: Array<{ date: string; amountUsd: number }>;
    monthlyRevenue: Array<{ month: string; amountUsd: number }>;
    productSales: Array<{ name: string; quantity: number; revenueUsd: number }>;
    repairStats: Array<{ status: string; count: number }>;
    inventoryHealth: { inStock: number; lowStock: number; outOfStock: number };
  };
}

export function AdminDashboardPage() {
  const { lang } = useI18n();
  const { formatPrice } = useCurrency();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    setError(null);
    apiRequest<DashboardData>('/admin/dashboard')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  if (loading) return <LoadingSkeleton rows={6} />;
  if (error || !data) return <ErrorState message={error ?? undefined} onRetry={load} />;

  const { kpis, charts } = data;
  const maxDaily = Math.max(1, ...charts.dailySales.map((d) => d.amountUsd));
  const maxMonthly = Math.max(1, ...charts.monthlyRevenue.map((m) => m.amountUsd));
  const maxProdRev = Math.max(1, ...charts.productSales.map((p) => p.revenueUsd));
  const maxRepairCount = Math.max(1, ...charts.repairStats.map((r) => r.count));
  const totalInv = Math.max(
    1,
    charts.inventoryHealth.inStock +
      charts.inventoryHealth.lowStock +
      charts.inventoryHealth.outOfStock
  );

  const kpiCards = [
    { label: lang === 'km' ? 'ចំណូលសរុប' : 'Total Revenue', val: formatPrice(kpis.totalRevenueUsd), icon: DollarSign },
    { label: lang === 'km' ? 'លក់ថ្ងៃនេះ' : "Today's Sales", val: formatPrice(kpis.todaySalesUsd), icon: DollarSign },
    { label: lang === 'km' ? 'លក់ប្រចាំខែ' : 'Monthly Sales', val: formatPrice(kpis.monthlySalesUsd), icon: DollarSign },
    { label: lang === 'km' ? 'ការបញ្ជាទិញសរុប' : 'Total Orders', val: String(kpis.totalOrders), icon: ShoppingBag },
    { label: lang === 'km' ? 'ការបញ្ជាទិញកំពុងរង់ចាំ' : 'Pending Orders', val: String(kpis.pendingOrders), icon: ShoppingBag },
    { label: lang === 'km' ? 'ផលិតផលសរុប' : 'Total Products', val: String(kpis.totalProducts), icon: Package },
    { label: lang === 'km' ? 'ស្តុកទាប' : 'Low Stock Alerts', val: String(kpis.lowStockProducts), icon: AlertTriangle },
    { label: lang === 'km' ? 'អតិថិជនសរុប' : 'Total Customers', val: String(kpis.totalCustomers), icon: Users },
    { label: lang === 'km' ? 'ការជួសជុលកំពុងដំណើរការ' : 'Pending Repairs', val: String(kpis.pendingRepairs), icon: Wrench },
    { label: lang === 'km' ? 'ជួសជុលបានបញ្ចប់' : 'Completed Repairs', val: String(kpis.completedRepairs), icon: CheckCircle2 }
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-white">
        {lang === 'km' ? 'ទិដ្ឋភាពទូទៅប្រព័ន្ធ' : 'Dashboard Analytics'}
      </h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {kpiCards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-4"
            >
              <div className="flex items-center justify-between text-[#A7B5AC]">
                <span className="text-xs font-medium">{c.label}</span>
                <Icon className="h-4 w-4 text-[#34D399]" />
              </div>
              <p className="mt-2 text-xl font-extrabold text-white">{c.val}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Daily Sales Chart */}
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5">
          <h2 className="text-sm font-bold text-[#34D399]">
            {lang === 'km' ? 'ការលក់ប្រចាំថ្ងៃ (១៤ ថ្ងៃចុងក្រោយ)' : 'Daily Sales (Last 14 Days)'}
          </h2>
          <div className="mt-4 flex h-44 items-end gap-1.5">
            {charts.dailySales.map((d) => {
              const pct = Math.max(4, Math.round((d.amountUsd / maxDaily) * 100));
              return (
                <div key={d.date} className="group flex flex-1 flex-col items-center gap-1">
                  <div
                    title={`${d.date}: ${formatPrice(d.amountUsd)}`}
                    className="w-full rounded-t bg-[#10B981]/80 transition group-hover:bg-[#34D399]"
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[9px] text-[#A7B5AC]">{d.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Monthly Revenue Chart */}
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5">
          <h2 className="text-sm font-bold text-[#34D399]">
            {lang === 'km' ? 'ចំណូលប្រចាំខែ (៦ ខែចុងក្រោយ)' : 'Monthly Revenue (6 Months)'}
          </h2>
          <div className="mt-4 flex h-44 items-end gap-3">
            {charts.monthlyRevenue.map((m) => {
              const pct = Math.max(4, Math.round((m.amountUsd / maxMonthly) * 100));
              return (
                <div key={m.month} className="flex flex-1 flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-white">
                    {formatPrice(m.amountUsd)}
                  </span>
                  <div
                    className="w-full rounded-t-lg bg-[#064E3B] border-t-2 border-[#34D399]"
                    style={{ height: `${pct}%` }}
                  />
                  <span className="text-[11px] text-[#A7B5AC]">{m.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Product Sales */}
        <div className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5">
          <h2 className="text-sm font-bold text-[#34D399]">
            {lang === 'km' ? 'ផលិតផលលក់ដាច់' : 'Product Sales Performance'}
          </h2>
          <div className="mt-4 space-y-3">
            {charts.productSales.length === 0 ? (
              <p className="text-xs text-[#A7B5AC]">No product sales recorded yet.</p>
            ) : (
              charts.productSales.map((p) => (
                <div key={p.name}>
                  <div className="flex justify-between text-xs">
                    <span className="truncate font-medium text-white">{p.name}</span>
                    <span className="text-[#34D399]">
                      {p.quantity} sold • {formatPrice(p.revenueUsd)}
                    </span>
                  </div>
                  <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#050B08]">
                    <div
                      className="h-full rounded-full bg-[#10B981]"
                      style={{ width: `${Math.round((p.revenueUsd / maxProdRev) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Repair Stats & Inventory Health */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5">
            <h2 className="text-sm font-bold text-[#34D399]">
              {lang === 'km' ? 'ស្ថិតិសេវាជួសជុល' : 'Repair Statistics'}
            </h2>
            <div className="mt-3 space-y-2.5">
              {charts.repairStats.length === 0 ? (
                <p className="text-xs text-[#A7B5AC]">No repair bookings yet.</p>
              ) : (
                charts.repairStats.map((r) => (
                  <div key={r.status} className="flex items-center gap-3 text-xs">
                    <span className="w-36 truncate text-[#A7B5AC]">{r.status}</span>
                    <div className="h-2 flex-1 rounded-full bg-[#050B08]">
                      <div
                        className="h-full rounded-full bg-[#34D399]"
                        style={{ width: `${Math.round((r.count / maxRepairCount) * 100)}%` }}
                      />
                    </div>
                    <span className="font-bold text-white">{r.count}</span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-5">
            <h2 className="text-sm font-bold text-[#34D399]">
              {lang === 'km' ? 'សុខភាពស្តុកទំនិញ' : 'Inventory Trends & Health'}
            </h2>
            <div className="mt-3 grid grid-cols-3 gap-3 text-center text-xs">
              <div className="rounded-xl bg-[#14221B] p-3">
                <p className="text-lg font-extrabold text-[#34D399]">
                  {charts.inventoryHealth.inStock}
                </p>
                <p className="text-[#A7B5AC]">Healthy</p>
              </div>
              <div className="rounded-xl bg-[#14221B] p-3">
                <p className="text-lg font-extrabold text-amber-300">
                  {charts.inventoryHealth.lowStock}
                </p>
                <p className="text-[#A7B5AC]">Low Stock</p>
              </div>
              <div className="rounded-xl bg-[#14221B] p-3">
                <p className="text-lg font-extrabold text-red-400">
                  {charts.inventoryHealth.outOfStock}
                </p>
                <p className="text-[#A7B5AC]">Out of Stock</p>
              </div>
            </div>
            <div className="mt-3 flex h-2.5 overflow-hidden rounded-full bg-[#050B08]">
              <div
                className="bg-[#10B981]"
                style={{ width: `${(charts.inventoryHealth.inStock / totalInv) * 100}%` }}
              />
              <div
                className="bg-amber-400"
                style={{ width: `${(charts.inventoryHealth.lowStock / totalInv) * 100}%` }}
              />
              <div
                className="bg-red-500"
                style={{ width: `${(charts.inventoryHealth.outOfStock / totalInv) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
