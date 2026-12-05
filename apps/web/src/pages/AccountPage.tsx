import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { LogOut, MapPin, Plus, Trash2, User, Wrench } from 'lucide-react';
import type { RepairBookingDTO } from '@vong/shared';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState, LoadingSkeleton } from '../components/States';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';

interface AddressItem {
  id: string;
  label: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  provinceOrCity: string | null;
  locationUrl: string | null;
  isDefault: boolean;
}

export function AccountPage({ initialMode }: { initialMode?: 'login' | 'register' | 'forgot' | 'reset' }) {
  const { lang, t } = useI18n();
  const { user, loading, login, register, logout, refreshMe } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [authTab, setAuthTab] = useState<'login' | 'register' | 'forgot' | 'reset'>(
    initialMode ?? (searchParams.get('token') ? 'reset' : 'login')
  );

  // Auth inputs
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState(searchParams.get('token') ?? '');
  const [newPassword, setNewPassword] = useState('');

  // Account data
  const [addresses, setAddresses] = useState<AddressItem[]>([]);
  const [repairs, setRepairs] = useState<RepairBookingDTO[]>([]);
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profileEmail, setProfileEmail] = useState('');

  // New address
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrLine, setAddrLine] = useState('');
  const [addrCity, setAddrCity] = useState('');
  const [addrMap, setAddrMap] = useState('');
  const [deleteAddrId, setDeleteAddrId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setProfileName(user.fullName);
    setProfilePhone(user.phone);
    setProfileEmail(user.email ?? '');
    Promise.all([
      apiRequest<{ addresses: AddressItem[] }>('/customers/me').catch(() => ({ addresses: [] })),
      apiRequest<RepairBookingDTO[]>('/repairs/my').catch(() => [])
    ]).then(([prof, rep]) => {
      setAddresses(prof.addresses);
      setRepairs(rep);
    });
  }, [user]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const logged = await login(identifier, password);
      notify(lang === 'km' ? 'ចូលគណនីជោគជ័យ' : 'Signed in successfully', 'success');
      if (logged.userType === 'STAFF') navigate('/admin');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await register({ fullName, phone, email: email || undefined, password });
      notify(lang === 'km' ? 'បង្កើតគណនីជោគជ័យ' : 'Account created', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/forgot-password', { method: 'POST', body: { identifier } });
      notify(
        lang === 'km'
          ? 'ប្រសិនបើគណនីមានទិន្នន័យត្រូវគ្នា តំណកំណត់ពាក្យសម្ងាត់ថ្មីត្រូវបានផ្ញើ។'
          : 'If an account matches, password reset instructions were processed.',
        'info'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token: resetToken, newPassword }
      });
      notify(lang === 'km' ? 'បានផ្លាស់ប្តូរពាក្យសម្ងាត់ជោគជ័យ' : 'Password reset complete', 'success');
      setAuthTab('login');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/customers/me', {
        method: 'PATCH',
        body: { fullName: profileName, phone: profilePhone, email: profileEmail }
      });
      await refreshMe();
      notify(lang === 'km' ? 'រក្សាទុកព័ត៌មានរួចរាល់' : 'Profile updated', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await apiRequest<AddressItem>('/customers/me/addresses', {
        method: 'POST',
        body: {
          label: addrLabel,
          recipientName: profileName,
          phone: profilePhone,
          addressLine: addrLine,
          provinceOrCity: addrCity || undefined,
          locationUrl: addrMap || undefined,
          isDefault: addresses.length === 0
        }
      });
      setAddresses((prev) => [...prev, created]);
      setAddrLine('');
      setAddrCity('');
      setAddrMap('');
      notify(lang === 'km' ? 'បានបន្ថែមអាសយដ្ឋាន' : 'Address saved', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  const confirmDeleteAddress = async () => {
    if (!deleteAddrId) return;
    try {
      await apiRequest(`/customers/me/addresses/${deleteAddrId}`, { method: 'DELETE' });
      setAddresses((prev) => prev.filter((a) => a.id !== deleteAddrId));
      setDeleteAddrId(null);
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <SeoHead
          title={t.nav.account}
          description="Customer Account - VONG ELECTRONICS"
          canonicalPath="/account"
        />

        <div className="rounded-3xl border border-[#10B981]/25 bg-[#101A15] p-6 sm:p-8">
          <div className="mb-6 flex gap-2 rounded-xl bg-[#050B08] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setAuthTab('login')}
              className={`flex-1 rounded-lg py-2 ${
                authTab === 'login' ? 'bg-[#10B981] text-[#050B08]' : 'text-[#A7B5AC]'
              }`}
            >
              {t.nav.login}
            </button>
            <button
              type="button"
              onClick={() => setAuthTab('register')}
              className={`flex-1 rounded-lg py-2 ${
                authTab === 'register' ? 'bg-[#10B981] text-[#050B08]' : 'text-[#A7B5AC]'
              }`}
            >
              {lang === 'km' ? 'ចុះឈ្មោះ' : 'Register'}
            </button>
          </div>

          {authTab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <h1 className="text-xl font-extrabold text-white">{t.nav.login}</h1>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={lang === 'km' ? 'លេខទូរស័ព្ទ ឬ អ៊ីមែល' : 'Phone or Email'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'km' ? 'ពាក្យសម្ងាត់' : 'Password'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                {t.nav.login}
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('forgot')}
                className="block w-full text-center text-xs text-[#34D399] hover:underline"
              >
                {lang === 'km' ? 'ភ្លេចពាក្យសម្ងាត់?' : 'Forgot password?'}
              </button>
            </form>
          )}

          {authTab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <h1 className="text-xl font-extrabold text-white">
                {lang === 'km' ? 'បង្កើតគណនីអតិថិជន' : 'Create Customer Account'}
              </h1>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={lang === 'km' ? 'ឈ្មោះពេញ *' : 'Full Name *'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder={lang === 'km' ? 'លេខទូរស័ព្ទ *' : 'Phone Number *'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={lang === 'km' ? 'អ៊ីមែល (ស្រេចចិត្ត)' : 'Email (optional)'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={lang === 'km' ? 'ពាក្យសម្ងាត់ (យ៉ាងតិច ៨ តួ)' : 'Password (min 8 chars)'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                {lang === 'km' ? 'បង្កើតគណនី' : 'Create Account'}
              </button>
            </form>
          )}

          {authTab === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <h1 className="text-xl font-extrabold text-white">
                {lang === 'km' ? 'ស្នើសុំកំណត់ពាក្យសម្ងាត់ថ្មី' : 'Reset Password'}
              </h1>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={lang === 'km' ? 'អ៊ីមែល ឬ លេខទូរស័ព្ទ' : 'Email or Phone'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08]"
              >
                {lang === 'km' ? 'ផ្ញើសំណើ' : 'Send Reset Request'}
              </button>
              <button
                type="button"
                onClick={() => setAuthTab('login')}
                className="block w-full text-center text-xs text-[#A7B5AC]"
              >
                {t.buttons.cancel}
              </button>
            </form>
          )}

          {authTab === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <h1 className="text-xl font-extrabold text-white">
                {lang === 'km' ? 'កំណត់ពាក្យសម្ងាត់ថ្មី' : 'Set New Password'}
              </h1>
              <input
                type="text"
                required
                value={resetToken}
                onChange={(e) => setResetToken(e.target.value)}
                placeholder="Reset Token"
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder={lang === 'km' ? 'ពាក្យសម្ងាត់ថ្មី' : 'New Password'}
                className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
              />
              <button
                type="submit"
                className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08]"
              >
                {t.buttons.save}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <SeoHead title={t.nav.account} description="Customer Profile & History" canonicalPath="/account" />

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#10B981]/25 bg-[#101A15] p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#064E3B] text-[#34D399]">
            <User className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white">{user.fullName}</h1>
            <p className="text-xs text-[#A7B5AC]">
              {user.phone} {user.email ? `• ${user.email}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/orders"
            className="rounded-xl border border-[#10B981]/40 px-4 py-2 text-xs font-bold text-[#34D399]"
          >
            {t.nav.orders}
          </Link>
          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-950/30 px-4 py-2 text-xs font-bold text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            {t.buttons.logout}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Profile Edit */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-4 rounded-2xl border border-[#10B981]/15 bg-[#101A15] p-6 lg:col-span-5"
        >
          <h2 className="text-lg font-bold text-white">
            {lang === 'km' ? 'ព័ត៌មានផ្ទាល់ខ្លួន' : 'Profile Information'}
          </h2>
          <input
            type="text"
            required
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
          />
          <input
            type="tel"
            required
            value={profilePhone}
            onChange={(e) => setProfilePhone(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
          />
          <input
            type="email"
            value={profileEmail}
            onChange={(e) => setProfileEmail(e.target.value)}
            placeholder="Email"
            className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#10B981] px-5 py-2.5 text-sm font-bold text-[#050B08]"
          >
            {t.buttons.save}
          </button>
        </form>

        {/* Saved Delivery Addresses */}
        <div className="space-y-4 rounded-2xl border border-[#10B981]/15 bg-[#101A15] p-6 lg:col-span-7">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <MapPin className="h-5 w-5 text-[#34D399]" />
            {lang === 'km' ? 'អាសយដ្ឋានដឹកជញ្ជូនដែលបានរក្សាទុក' : 'Saved Delivery Addresses'}
          </h2>

          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#14221B] p-4 text-sm"
            >
              <div>
                <p className="font-bold text-[#34D399]">{addr.label}</p>
                <p className="mt-1 text-white">{addr.addressLine}</p>
                {addr.provinceOrCity && (
                  <p className="text-xs text-[#A7B5AC]">{addr.provinceOrCity}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setDeleteAddrId(addr.id)}
                className="text-red-400 hover:text-red-300"
                aria-label="Delete address"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}

          <form onSubmit={handleAddAddress} className="grid grid-cols-1 gap-3 border-t border-white/10 pt-4 sm:grid-cols-2">
            <input
              type="text"
              required
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder={lang === 'km' ? 'ឈ្មោះសម្គាល់ (ផ្ទះ/ការិយាល័យ)' : 'Label (Home/Office)'}
              className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              value={addrCity}
              onChange={(e) => setAddrCity(e.target.value)}
              placeholder={lang === 'km' ? 'រាជធានី / ខេត្ត' : 'City / Province'}
              className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              required
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder={lang === 'km' ? 'អាសយដ្ឋានលម្អិត *' : 'Street Address *'}
              className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white sm:col-span-2"
            />
            <input
              type="url"
              value={addrMap}
              onChange={(e) => setAddrMap(e.target.value)}
              placeholder="Google Maps Link (optional)"
              className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#10B981] px-4 py-2 text-xs font-bold text-[#34D399] sm:col-span-2"
            >
              <Plus className="h-4 w-4" />
              {lang === 'km' ? 'បន្ថែមអាសយដ្ឋានថ្មី' : 'Add Delivery Address'}
            </button>
          </form>
        </div>
      </div>

      {/* Customer Repair History */}
      <div className="rounded-2xl border border-[#10B981]/15 bg-[#101A15] p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <Wrench className="h-5 w-5 text-[#34D399]" />
            {lang === 'km' ? 'ប្រវត្តិការកក់ជួសជុលរបស់ខ្ញុំ' : 'My Repair Bookings'}
          </h2>
          <Link to="/repairs/book" className="text-xs font-bold text-[#34D399] hover:underline">
            + {t.buttons.bookRepair}
          </Link>
        </div>

        {repairs.length === 0 ? (
          <EmptyState title={lang === 'km' ? 'មិនទាន់មានការកក់ជួសជុលទេ' : 'No repair bookings yet'} />
        ) : (
          <div className="space-y-3">
            {repairs.map((r) => (
              <div
                key={r.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#14221B] p-4 text-sm"
              >
                <div>
                  <p className="font-bold text-[#34D399]">{r.bookingNumber}</p>
                  <p className="text-white">
                    {r.bicycleBrand} {r.bicycleModel} • {t.repairCategories[r.problemCategory]}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-lg bg-[#064E3B] px-3 py-1 text-xs font-bold text-[#34D399]">
                    {t.repairStatuses[r.status]}
                  </span>
                  <Link
                    to={`/repairs/track?bookingNumber=${encodeURIComponent(r.bookingNumber)}&phone=${encodeURIComponent(r.phone)}`}
                    className="text-xs font-semibold text-white underline"
                  >
                    {t.buttons.checkStatus}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteAddrId)}
        title={lang === 'km' ? 'លុបអាសយដ្ឋាន?' : 'Delete Address?'}
        message={lang === 'km' ? 'តើអ្នកប្រាកដថាចង់លុបអាសយដ្ឋាននេះមែនទេ?' : 'Remove this saved delivery address?'}
        danger
        onConfirm={() => void confirmDeleteAddress()}
        onCancel={() => setDeleteAddrId(null)}
      />
    </div>
  );
}
