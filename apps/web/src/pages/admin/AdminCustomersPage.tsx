import { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { LoadingSkeleton } from '../../components/States';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';
import { formatUsd } from '../../lib/format';

interface CustomerRow {
  id: string;
  fullName: string;
  phone: string;
  email: string | null;
  orders: Array<{ id: string; orderNumber: string; totalUsd: string; status: string }>;
  repairBookings: Array<{ id: string; bookingNumber: string; status: string }>;
}

export function AdminCustomersPage() {
  const { lang } = useI18n();
  const [q, setQ] = useState('');
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async (search = '') => {
    setLoading(true);
    try {
      const qs = search.trim() ? `?q=${encodeURIComponent(search.trim())}` : '';
      const data = await apiRequest<CustomerRow[]>(`/admin/customers${qs}`);
      setCustomers(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white">
          {lang === 'km' ? 'បញ្ជីអតិថិជន' : 'Customer Directory'}
        </h1>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void load(q);
          }}
          className="flex gap-2"
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name / phone..."
            className="rounded-xl border border-white/15 bg-[#101A15] px-4 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#10B981] px-4 py-2 text-sm font-bold text-[#050B08]"
          >
            <Search className="h-4 w-4" />
          </button>
        </form>
      </div>

      {loading ? (
        <LoadingSkeleton rows={5} />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Orders</th>
                <th className="px-4 py-3">Total Spent</th>
                <th className="px-4 py-3">Repairs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {customers.map((c) => {
                const spent = c.orders.reduce((acc, o) => acc + Number(o.totalUsd), 0);
                return (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-semibold text-white">{c.fullName}</td>
                    <td className="px-4 py-3 text-xs text-[#34D399]">{c.phone}</td>
                    <td className="px-4 py-3">{c.orders.length}</td>
                    <td className="px-4 py-3 font-bold text-white">{formatUsd(spent)}</td>
                    <td className="px-4 py-3">{c.repairBookings.length}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
