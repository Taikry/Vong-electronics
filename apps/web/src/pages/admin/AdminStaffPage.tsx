import React, { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { STAFF_ROLES, type StaffRole } from '@vong/shared';
import { LoadingSkeleton } from '../../components/States';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';

interface StaffRow {
  id: string;
  userId: string;
  fullName: string;
  phone: string;
  email: string | null;
  title: string | null;
  isActive: boolean;
  roles: StaffRole[];
  isTechnician: boolean;
}

export function AdminStaffPage() {
  const { lang } = useI18n();
  const { notify } = useToast();
  const [staff, setStaff] = useState<StaffRow[]>([]);
  const [loading, setLoading] = useState(true);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<StaffRole>('SALES_STAFF');
  const [title, setTitle] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setStaff(await apiRequest<StaffRow[]>('/admin/staff'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/staff', {
        method: 'POST',
        body: {
          fullName,
          phone,
          email,
          password,
          role,
          title: title || undefined,
          isTechnician: role === 'REPAIR_TECHNICIAN'
        }
      });
      setFullName('');
      setPhone('');
      setEmail('');
      setPassword('');
      setTitle('');
      await load();
      notify('Staff account created', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to create staff', 'error');
    }
  };

  if (loading) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-white">
        {lang === 'km' ? 'គ្រប់គ្រងបុគ្គលិក និងសិទ្ធិប្រព័ន្ធ' : 'Staff & Role-Based Permissions'}
      </h1>

      <div className="overflow-x-auto rounded-2xl border border-[#10B981]/20 bg-[#101A15]">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-white/10 bg-[#14221B] text-xs uppercase text-[#A7B5AC]">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Phone / Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Technician</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {staff.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-semibold text-white">{s.fullName}</td>
                <td className="px-4 py-3 text-xs text-[#A7B5AC]">
                  {s.phone} • {s.email}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-md bg-[#064E3B] px-2.5 py-0.5 text-xs font-bold text-[#34D399]">
                    {s.roles.join(', ')}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs">{s.isTechnician ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <form
        onSubmit={handleCreate}
        className="space-y-4 rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-6"
      >
        <h2 className="flex items-center gap-2 text-lg font-bold text-white">
          <Plus className="h-5 w-5 text-[#34D399]" />
          Create Staff Member
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            placeholder="Full Name *"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
          <input
            type="tel"
            required
            placeholder="Phone *"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
          <input
            type="email"
            required
            placeholder="Email *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={8}
            placeholder="Initial Password (min 8 chars) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as StaffRole)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          >
            {STAFF_ROLES.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Job Title (optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-extrabold text-[#050B08]"
        >
          Add Staff Account
        </button>
      </form>
    </div>
  );
}
