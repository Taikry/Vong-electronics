import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Package,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench
} from 'lucide-react';
import { REPAIR_STATUSES, type RepairBookingDTO } from '@vong/shared';
import { ErrorState } from '../components/States';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { SeoHead } from '../lib/seo';

export function RepairTrackingPage() {
  const { lang, pick, t } = useI18n();
  const { formatPrice, formatBoth } = useCurrency();
  const { settings } = useSettings();
  const [searchParams, setSearchParams] = useSearchParams();

  const [bookingNumber, setBookingNumber] = useState(searchParams.get('bookingNumber') ?? '');
  const [phone, setPhone] = useState(searchParams.get('phone') ?? '');
  const [booking, setBooking] = useState<RepairBookingDTO | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const performLookup = async (ref: string, ph: string) => {
    if (!ref.trim() || !ph.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiRequest<RepairBookingDTO>(
        `/repairs/track?bookingNumber=${encodeURIComponent(ref.trim())}&phone=${encodeURIComponent(ph.trim())}`
      );
      setBooking(data);
    } catch (err) {
      setBooking(null);
      setError(err instanceof Error ? err.message : t.common.errorGeneric);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const qRef = searchParams.get('bookingNumber');
    const qPhone = searchParams.get('phone');
    if (qRef && qPhone) {
      void performLookup(qRef, qPhone);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ bookingNumber: bookingNumber.trim(), phone: phone.trim() });
    void performLookup(bookingNumber, phone);
  };

  const progressSteps = REPAIR_STATUSES.filter((s) => s !== 'CANCELLED');
  const currentIdx = booking ? progressSteps.findIndex((s) => s === booking.status) : -1;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <SeoHead
        title={t.nav.repairTrack}
        description="Track your electric bicycle repair status online at VONG ELECTRONICS"
        canonicalPath="/repairs/track"
      />

      <div className="no-print mb-8">
        <h1 className="text-3xl font-extrabold text-white">{t.nav.repairTrack}</h1>
        <p className="mt-2 text-sm text-[#A7B5AC]">
          {lang === 'km'
            ? 'បញ្ចូលលេខកូដកក់ និងលេខទូរស័ព្ទរបស់លោកអ្នកដើម្បីផ្ទៀងផ្ទាត់ និងពិនិត្យស្ថានភាពជួសជុល'
            : 'Enter both your booking reference number and phone number to verify and view live repair updates.'}
        </p>

        <form
          onSubmit={handleSubmit}
          className="ios-card mt-6 grid grid-cols-1 gap-3 rounded-[24px] p-5 sm:grid-cols-12"
        >
          <div className="sm:col-span-5">
            <label htmlFor="track-booking-number" className="sr-only">
              Booking Reference
            </label>
            <input
              id="track-booking-number"
              name="bookingNumber"
              type="text"
              required
              value={bookingNumber}
              onChange={(e) => setBookingNumber(e.target.value)}
              placeholder="VE-REP-20261205-XXXXXX"
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="track-phone" className="sr-only">
              Phone Number
            </label>
            <input
              id="track-phone"
              name="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={lang === 'km' ? 'លេខទូរស័ព្ទ' : 'Phone Number'}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="ios-press inline-flex items-center justify-center gap-2 rounded-full bg-[#10B981] px-4 py-2.5 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399] sm:col-span-3"
          >
            <Search className="h-4 w-4" />
            {t.buttons.checkStatus}
          </button>
        </form>
      </div>

      {error && <ErrorState message={error} />}

      {booking && (
        <div className="print-only ios-card space-y-6 rounded-[28px] p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#34D399]">
                {settings.businessName} • {settings.phone}
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-white">{booking.bookingNumber}</h2>
              <p className="mt-1 text-sm text-[#A7B5AC]">
                {booking.customerName} • {booking.phone}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
                  booking.status === 'CANCELLED'
                    ? 'bg-red-950 text-red-300'
                    : 'bg-[#064E3B] text-[#34D399]'
                }`}
              >
                {t.repairStatuses[booking.status]}
              </span>
              <button
                type="button"
                onClick={() => window.print()}
                className="no-print ios-press inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3.5 py-1.5 text-xs font-semibold text-white hover:border-[#10B981]"
              >
                <Printer className="h-4 w-4" />
                {t.buttons.printReceipt}
              </button>
            </div>
          </div>

          {/* Animated Visual Repair Progress Stepper */}
          {booking.status !== 'CANCELLED' && (
            <div className="rounded-2xl border border-white/10 bg-[#08100C]/80 p-4 sm:p-5">
              <div className="mb-3 flex items-center justify-between text-xs font-semibold text-[#A7B5AC]">
                <span>{lang === 'km' ? 'វឌ្ឍនភាពជួសជុល' : 'Repair Progress'}</span>
                <span className="font-bold text-[#34D399]">
                  {Math.max(1, currentIdx + 1)} / {progressSteps.length}
                </span>
              </div>
              <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#059669] via-[#10B981] to-[#34D399] transition-all duration-500"
                  style={{
                    width: `${
                      currentIdx <= 0
                        ? 14
                        : Math.min(100, Math.round(((currentIdx + 1) / progressSteps.length) * 100))
                    }%`
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
                {progressSteps.map((st, idx) => {
                  const done = currentIdx >= idx;
                  const active = currentIdx === idx;
                  const StepIcon =
                    idx === 0
                      ? ClipboardCheck
                      : idx === 1
                        ? Search
                        : idx === 2
                          ? Package
                          : idx === 3
                            ? Wrench
                            : idx === 4
                              ? ShieldCheck
                              : idx === 5
                                ? Sparkles
                                : CheckCircle2;
                  return (
                    <div
                      key={st}
                      className={`rounded-2xl border p-2.5 text-center text-[11px] font-semibold transition ${
                        active
                          ? 'border-[#34D399] bg-[#064E3B] text-white shadow-[0_0_20px_rgba(16,185,129,0.28)]'
                          : done
                            ? 'border-[#10B981]/50 bg-[#064E3B]/55 text-white'
                            : 'border-white/10 bg-[#050B08] text-[#A7B5AC]'
                      }`}
                    >
                      <StepIcon
                        className={`mx-auto mb-1.5 h-4 w-4 ${
                          active
                            ? 'animate-pulse text-[#34D399]'
                            : done
                              ? 'text-[#34D399]'
                              : 'text-white/25'
                        }`}
                      />
                      {t.repairStatuses[st]}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Bicycle & Cost details */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="rounded-xl bg-[#14221B] p-4 text-sm">
              <h3 className="font-bold text-[#34D399]">
                {lang === 'km' ? 'ព័ត៌មានកង់អាគុយ' : 'Bicycle & Problem'}
              </h3>
              <p className="mt-2 text-white">
                {booking.bicycleBrand} {booking.bicycleModel} ({booking.bicycleType})
              </p>
              <p className="mt-1 text-xs text-[#A7B5AC]">
                {t.repairCategories[booking.problemCategory]}
              </p>
              <p className="mt-2 text-xs text-white/90">{booking.problemDescription}</p>
              {booking.technician && (
                <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                  <Wrench className="h-3.5 w-3.5" />
                  {lang === 'km' ? 'ជាងទទួលបន្ទុក' : 'Technician'}: {booking.technician.fullName}
                </p>
              )}
            </div>

            <div className="rounded-xl bg-[#14221B] p-4 text-sm">
              <h3 className="font-bold text-[#34D399]">
                {lang === 'km' ? 'ការពិនិត្យ និងតម្លៃ' : 'Inspection & Costs'}
              </h3>
              <p className="mt-2 text-xs text-[#A7B5AC]">
                {booking.inspectionNotes ||
                  (lang === 'km' ? 'មិនទាន់មានកំណត់ចំណាំពិនិត្យទេ' : 'Pending technician inspection notes')}
              </p>
              <div className="mt-4 space-y-1">
                {booking.estimatedCostUsd !== null && (
                  <p className="text-xs text-[#A7B5AC]">
                    {lang === 'km' ? 'តម្លៃប៉ាន់ស្មាន' : 'Estimated'}:{' '}
                    <strong className="text-white">{formatPrice(booking.estimatedCostUsd)}</strong>
                  </p>
                )}
                {booking.finalCostUsd !== null && (
                  <p className="text-base font-extrabold text-[#34D399]">
                    {lang === 'km' ? 'តម្លៃសរុប' : 'Final Cost'}: {formatPrice(booking.finalCostUsd)}{' '}
                    <span className="text-xs font-normal text-[#A7B5AC]">
                      ({formatBoth(booking.finalCostUsd).khr})
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {booking.parts.length > 0 && (
            <div className="rounded-xl bg-[#14221B] p-4">
              <h3 className="text-sm font-bold text-[#34D399]">
                {lang === 'km' ? 'គ្រឿងបន្លាស់បានផ្លាស់ប្តូរ' : 'Replacement Parts'}
              </h3>
              <div className="mt-2 divide-y divide-white/10 text-sm">
                {booking.parts.map((part) => (
                  <div key={part.id} className="flex justify-between py-2">
                    <span>
                      {part.partName} × {part.quantity}
                    </span>
                    <span className="font-semibold text-[#34D399]">
                      {formatPrice(part.unitCostUsd * part.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Timeline Updates */}
          <div>
            <h3 className="text-sm font-bold text-white">
              {lang === 'km' ? 'ប្រវត្តិវឌ្ឍនភាព' : 'Status Timeline'}
            </h3>
            <div className="mt-3 space-y-2.5">
              {booking.updates.map((u) => (
                <div
                  key={u.id}
                  className="flex items-start justify-between gap-4 rounded-xl border border-white/10 bg-[#050B08] p-3.5 text-sm"
                >
                  <div>
                    <span className="text-xs font-bold text-[#34D399]">
                      {t.repairStatuses[u.status]}
                    </span>
                    <p className="mt-0.5 text-xs text-white/90">{pick(u.noteKm, u.noteEn)}</p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-[11px] text-[#A7B5AC]">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(u.createdAt, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {booking.images.length > 0 && (
            <div>
              <h3 className="text-sm font-bold text-white">
                {lang === 'km' ? 'រូបភាព' : 'Photos'}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {booking.images.map((img) => (
                  <a key={img.id} href={img.url} target="_blank" rel="noopener noreferrer">
                    <img
                      src={img.url}
                      alt=""
                      className="aspect-square w-full rounded-xl border border-white/10 object-cover"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
