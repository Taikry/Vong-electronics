import React, { useEffect, useState } from 'react';
import { ImagePlus, Plus } from 'lucide-react';
import { useSettings } from '../../contexts/SettingsContext';
import { useToast } from '../../contexts/ToastContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';

interface CouponItem {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FIXED_USD';
  discountValue: string;
  minOrderUsd: string;
  usedCount: number;
  isActive: boolean;
}

interface ReviewModItem {
  id: string;
  rating: number;
  comment: string;
  isVerified: boolean;
  isPublished: boolean;
  customer: { fullName: string; phone: string };
}

interface InquiryItem {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export function AdminSettingsPage() {
  const { lang } = useI18n();
  const { settings, refreshSettings } = useSettings();
  const { notify } = useToast();

  const [form, setForm] = useState({
    businessName: settings.businessName,
    taglineKm: settings.taglineKm,
    taglineEn: settings.taglineEn,
    phone: settings.phone,
    telegramUrl: settings.telegramUrl,
    facebookUrl: settings.facebookUrl,
    googleMapsUrl: settings.googleMapsUrl,
    email: settings.email ?? '',
    streetAddressKm: settings.streetAddressKm ?? '',
    streetAddressEn: settings.streetAddressEn ?? '',
    businessHoursKm: settings.businessHoursKm ?? '',
    businessHoursEn: settings.businessHoursEn ?? '',
    logoUrl: settings.logoUrl ?? '',
    defaultLanguage: settings.defaultLanguage,
    defaultCurrency: settings.defaultCurrency,
    exchangeRateKhr: settings.exchangeRateKhr,
    defaultDeliveryFeeUsd: settings.defaultDeliveryFeeUsd,
    warrantyPolicyKm: settings.warrantyPolicyKm ?? '',
    warrantyPolicyEn: settings.warrantyPolicyEn ?? '',
    abaAccountName: settings.abaAccountName ?? '',
    abaAccountNumber: settings.abaAccountNumber ?? '',
    bakongAccountId: settings.bakongAccountId ?? '',
    seoTitleKm: settings.seoTitleKm ?? '',
    seoTitleEn: settings.seoTitleEn ?? '',
    seoDescriptionKm: settings.seoDescriptionKm ?? '',
    seoDescriptionEn: settings.seoDescriptionEn ?? '',
    ebikeVideoUrl: settings.ebikeVideoUrl ?? '/videos/real-ebike-care.mp4',
    repairVideoUrl: settings.repairVideoUrl ?? '/videos/real-motor-repair.mp4'
  });

  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [reviews, setReviews] = useState<ReviewModItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'PERCENT' | 'FIXED_USD'>('PERCENT');
  const [newCouponValue, setNewCouponValue] = useState('10');

  useEffect(() => {
    setForm({
      businessName: settings.businessName,
      taglineKm: settings.taglineKm,
      taglineEn: settings.taglineEn,
      phone: settings.phone,
      telegramUrl: settings.telegramUrl,
      facebookUrl: settings.facebookUrl,
      googleMapsUrl: settings.googleMapsUrl,
      email: settings.email ?? '',
      streetAddressKm: settings.streetAddressKm ?? '',
      streetAddressEn: settings.streetAddressEn ?? '',
      businessHoursKm: settings.businessHoursKm ?? '',
      businessHoursEn: settings.businessHoursEn ?? '',
      logoUrl: settings.logoUrl ?? '',
      defaultLanguage: settings.defaultLanguage,
      defaultCurrency: settings.defaultCurrency,
      exchangeRateKhr: settings.exchangeRateKhr,
      defaultDeliveryFeeUsd: settings.defaultDeliveryFeeUsd,
      warrantyPolicyKm: settings.warrantyPolicyKm ?? '',
      warrantyPolicyEn: settings.warrantyPolicyEn ?? '',
      abaAccountName: settings.abaAccountName ?? '',
      abaAccountNumber: settings.abaAccountNumber ?? '',
      bakongAccountId: settings.bakongAccountId ?? '',
      seoTitleKm: settings.seoTitleKm ?? '',
      seoTitleEn: settings.seoTitleEn ?? '',
      seoDescriptionKm: settings.seoDescriptionKm ?? '',
      seoDescriptionEn: settings.seoDescriptionEn ?? '',
      ebikeVideoUrl: settings.ebikeVideoUrl ?? '/videos/real-ebike-care.mp4',
      repairVideoUrl: settings.repairVideoUrl ?? '/videos/real-motor-repair.mp4'
    });
  }, [settings]);

  const loadAux = async () => {
    const [c, r, inq] = await Promise.all([
      apiRequest<CouponItem[]>('/admin/coupons').catch(() => []),
      apiRequest<ReviewModItem[]>('/admin/reviews').catch(() => []),
      apiRequest<InquiryItem[]>('/admin/inquiries').catch(() => [])
    ]);
    setCoupons(c);
    setReviews(r);
    setInquiries(inq);
  };

  useEffect(() => {
    void loadAux();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/settings', {
        method: 'PUT',
        body: {
          ...form,
          exchangeRateKhr: Number(form.exchangeRateKhr),
          defaultDeliveryFeeUsd: Number(form.defaultDeliveryFeeUsd),
          email: form.email || null,
          logoUrl: form.logoUrl || null,
          streetAddressKm: form.streetAddressKm || null,
          streetAddressEn: form.streetAddressEn || null,
          businessHoursKm: form.businessHoursKm || null,
          businessHoursEn: form.businessHoursEn || null,
          warrantyPolicyKm: form.warrantyPolicyKm || null,
          warrantyPolicyEn: form.warrantyPolicyEn || null,
          abaAccountName: form.abaAccountName || null,
          abaAccountNumber: form.abaAccountNumber || null,
          bakongAccountId: form.bakongAccountId || null,
          seoTitleKm: form.seoTitleKm || null,
          seoTitleEn: form.seoTitleEn || null,
          seoDescriptionKm: form.seoDescriptionKm || null,
          seoDescriptionEn: form.seoDescriptionEn || null,
          ebikeVideoUrl: form.ebikeVideoUrl || null,
          repairVideoUrl: form.repairVideoUrl || null
        }
      });
      await refreshSettings();
      notify('Business settings updated', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Save failed', 'error');
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('files', file);
    try {
      const uploaded = await apiRequest<Array<{ url: string }>>('/admin/uploads/branding', {
        method: 'POST',
        body: fd,
        isFormData: true
      });
      if (uploaded[0]) {
        setForm((prev) => ({ ...prev, logoUrl: uploaded[0]!.url }));
        notify('Logo uploaded — click Save Settings to apply', 'info');
      }
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Upload failed', 'error');
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/admin/coupons', {
        method: 'POST',
        body: {
          code: newCouponCode,
          discountType: newCouponType,
          discountValue: Number(newCouponValue),
          minOrderUsd: 0,
          isActive: true
        }
      });
      setNewCouponCode('');
      await loadAux();
      notify('Coupon created', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Coupon failed', 'error');
    }
  };

  const toggleReviewPublish = async (id: string, nextVal: boolean) => {
    await apiRequest(`/admin/reviews/${id}`, {
      method: 'PATCH',
      body: { isPublished: nextVal }
    });
    await loadAux();
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-white">
        {lang === 'km' ? 'ការកំណត់ហាង និងគេហទំព័រ' : 'Website & Business Settings'}
      </h1>

      <form
        onSubmit={handleSaveSettings}
        className="space-y-6 rounded-2xl border border-[#10B981]/20 bg-[#101A15] p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div>
            <h2 className="text-base font-bold text-[#34D399]">Official Identity & Contact</h2>
            <p className="text-xs text-[#A7B5AC]">
              Configure optional street address, business hours, email, ABA/Bakong details, and SEO tags.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-3.5 py-2 text-xs font-semibold text-white">
            <ImagePlus className="h-4 w-4 text-[#34D399]" />
            Upload Custom Logo
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleLogoUpload} className="hidden" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Business Name</label>
            <input
              value={form.businessName}
              onChange={(e) => setForm({ ...form, businessName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Tagline (Khmer)</label>
            <input
              value={form.taglineKm}
              onChange={(e) => setForm({ ...form, taglineKm: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Tagline (English)</label>
            <input
              value={form.taglineEn}
              onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Telegram URL</label>
            <input
              value={form.telegramUrl}
              onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Facebook URL</label>
            <input
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Google Maps URL</label>
            <input
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Contact Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Street Address (Khmer)</label>
            <input
              value={form.streetAddressKm}
              onChange={(e) => setForm({ ...form, streetAddressKm: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Street Address (English)</label>
            <input
              value={form.streetAddressEn}
              onChange={(e) => setForm({ ...form, streetAddressEn: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Business Hours (Khmer)</label>
            <input
              value={form.businessHoursKm}
              onChange={(e) => setForm({ ...form, businessHoursKm: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Business Hours (English)</label>
            <input
              value={form.businessHoursEn}
              onChange={(e) => setForm({ ...form, businessHoursEn: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Exchange Rate (KHR per $1 USD)</label>
            <input
              type="number"
              value={form.exchangeRateKhr}
              onChange={(e) => setForm({ ...form, exchangeRateKhr: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Default Delivery Fee (USD)</label>
            <input
              type="number"
              step="0.01"
              value={form.defaultDeliveryFeeUsd}
              onChange={(e) => setForm({ ...form, defaultDeliveryFeeUsd: Number(e.target.value) })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">ABA Account Name</label>
            <input
              value={form.abaAccountName}
              onChange={(e) => setForm({ ...form, abaAccountName: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">ABA Account Number</label>
            <input
              value={form.abaAccountNumber}
              onChange={(e) => setForm({ ...form, abaAccountNumber: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Bakong Account ID (e.g. merchant@aclb)</label>
            <input
              value={form.bakongAccountId}
              onChange={(e) => setForm({ ...form, bakongAccountId: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">SEO Title (English)</label>
            <input
              value={form.seoTitleEn}
              onChange={(e) => setForm({ ...form, seoTitleEn: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="settings-ebike-video" className="mb-1 block text-xs text-[#A7B5AC]">
              E-Bike Showcase Video URL (MP4 or YouTube)
            </label>
            <input
              id="settings-ebike-video"
              name="ebikeVideoUrl"
              value={form.ebikeVideoUrl}
              onChange={(e) => setForm({ ...form, ebikeVideoUrl: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="settings-repair-video" className="mb-1 block text-xs text-[#A7B5AC]">
              Repair Workshop Video URL (MP4 or YouTube)
            </label>
            <input
              id="settings-repair-video"
              name="repairVideoUrl"
              value={form.repairVideoUrl}
              onChange={(e) => setForm({ ...form, repairVideoUrl: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="settings-warranty-km" className="mb-1 block text-xs text-[#A7B5AC]">Warranty Policy (Khmer)</label>
            <textarea
              id="settings-warranty-km"
              rows={3}
              value={form.warrantyPolicyKm}
              onChange={(e) => setForm({ ...form, warrantyPolicyKm: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs text-[#A7B5AC]">Warranty Policy (English)</label>
            <textarea
              rows={3}
              value={form.warrantyPolicyEn}
              onChange={(e) => setForm({ ...form, warrantyPolicyEn: e.target.value })}
              className="w-full rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#10B981] px-6 py-3 text-sm font-extrabold text-[#050B08]"
        >
          Save Business Settings
        </button>
      </form>

      {/* Discount Coupons */}
      <div className="rounded-2xl border border-white/10 bg-[#101A15] p-6">
        <h2 className="text-base font-bold text-[#34D399]">Discount Coupons</h2>
        <form onSubmit={handleCreateCoupon} className="mt-4 flex flex-wrap gap-2">
          <input
            required
            placeholder="CODE (e.g. VONG10)"
            value={newCouponCode}
            onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white uppercase"
          />
          <select
            value={newCouponType}
            onChange={(e) => setNewCouponType(e.target.value as 'PERCENT' | 'FIXED_USD')}
            className="rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          >
            <option value="PERCENT">Percent (%)</option>
            <option value="FIXED_USD">Fixed ($ USD)</option>
          </select>
          <input
            type="number"
            required
            value={newCouponValue}
            onChange={(e) => setNewCouponValue(e.target.value)}
            className="w-28 rounded-xl border border-white/15 bg-[#050B08] px-3 py-2 text-sm text-white"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08]"
          >
            <Plus className="h-4 w-4" /> Create Coupon
          </button>
        </form>
        <div className="mt-4 space-y-2 text-xs">
          {coupons.map((c) => (
            <div key={c.id} className="flex justify-between rounded-xl bg-[#14221B] px-4 py-2.5">
              <span className="font-mono font-bold text-[#34D399]">{c.code}</span>
              <span>
                {c.discountType === 'PERCENT' ? `${c.discountValue}%` : `$${c.discountValue}`} • Used {c.usedCount}x
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Review Moderation & Inquiries */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#101A15] p-6">
          <h2 className="mb-3 text-base font-bold text-[#34D399]">Verified Reviews Moderation</h2>
          {reviews.length === 0 ? (
            <p className="text-xs text-[#A7B5AC]">No customer reviews submitted yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {reviews.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#14221B] p-3">
                  <div className="flex justify-between">
                    <strong>{r.customer.fullName} ({r.rating}★)</strong>
                    <button
                      type="button"
                      onClick={() => void toggleReviewPublish(r.id, !r.isPublished)}
                      className="text-[#34D399] underline"
                    >
                      {r.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>
                  <p className="mt-1 text-[#A7B5AC]">{r.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#101A15] p-6">
          <h2 className="mb-3 text-base font-bold text-[#34D399]">Contact Inquiries</h2>
          {inquiries.length === 0 ? (
            <p className="text-xs text-[#A7B5AC]">No contact messages received yet.</p>
          ) : (
            <div className="space-y-3 text-xs">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-xl bg-[#14221B] p-3">
                  <p className="font-bold text-white">
                    {inq.subject} — {inq.name} ({inq.phone})
                  </p>
                  <p className="mt-1 text-[#A7B5AC]">{inq.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
