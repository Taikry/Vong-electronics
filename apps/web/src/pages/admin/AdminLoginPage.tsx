import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { SeoHead } from '../../lib/seo';

export function AdminLoginPage() {
  const { lang } = useI18n();
  const { login } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const user = await login(identifier, password);
      if (user.userType !== 'STAFF') {
        notify('This account does not have staff/admin access.', 'error');
        return;
      }
      navigate('/admin');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#050B08] px-4 py-12">
      <SeoHead
        title="Admin Portal Login"
        description="VONG ELECTRONICS Staff & Admin Management Login"
        canonicalPath="/admin/login"
      />
      <div className="w-full max-w-md rounded-3xl border border-[#10B981]/30 bg-[#101A15] p-8 shadow-2xl">
        <div className="flex justify-center">
          <BrandLogo variant="emblem" />
        </div>
        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-widest text-[#34D399]">
          <ShieldCheck className="h-4 w-4" />
          <span>{lang === 'km' ? 'ចូលប្រព័ន្ធគ្រប់គ្រងហាង' : 'Staff & Admin Portal'}</span>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            required
            value={identifier}
            onChange={(e) => setIdentifier(e.target.value)}
            placeholder={lang === 'km' ? 'អ៊ីមែល ឬ លេខទូរស័ព្ទបុគ្គលិក' : 'Staff Email or Phone'}
            className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-3 text-sm text-white focus:border-[#10B981] focus:outline-none"
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={lang === 'km' ? 'ពាក្យសម្ងាត់' : 'Password'}
            className="w-full rounded-xl border border-white/15 bg-[#050B08] px-4 py-3 text-sm text-white focus:border-[#10B981] focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399] disabled:opacity-50"
          >
            {submitting ? '...' : lang === 'km' ? 'ចូលគ្រប់គ្រង' : 'Sign In to Admin'}
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-[#A7B5AC]">
          <Link to="/" className="hover:text-[#34D399]">
            ← {lang === 'km' ? 'ត្រឡប់ទៅគេហទំព័រ' : 'Back to Public Storefront'}
          </Link>
        </div>
      </div>
    </div>
  );
}
