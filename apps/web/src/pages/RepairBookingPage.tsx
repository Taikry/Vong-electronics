import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Battery,
  BatteryCharging,
  Cable,
  Calendar,
  CheckCircle2,
  CircleDot,
  Cpu,
  Disc,
  Gauge,
  HelpCircle,
  ImagePlus,
  Monitor,
  PlugZap,
  Sliders,
  Wrench,
  X
} from 'lucide-react';
import { REPAIR_CATEGORIES, type RepairBookingDTO, type RepairCategory } from '@vong/shared';
import { VideoShowcaseCard } from '../components/VideoShowcase';
import { useAuth } from '../contexts/AuthContext';
import { useSettings } from '../contexts/SettingsContext';
import { useToast } from '../contexts/ToastContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { SeoHead } from '../lib/seo';

export function RepairBookingPage() {
  const { lang, t } = useI18n();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { notify } = useToast();
  const [searchParams] = useSearchParams();

  const initialCat = searchParams.get('category');
  const defaultCat: RepairCategory = REPAIR_CATEGORIES.includes(initialCat as RepairCategory)
    ? (initialCat as RepairCategory)
    : 'BATTERY_INSPECTION';

  const todayStr = new Date().toISOString().slice(0, 10);

  const [customerName, setCustomerName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [bicycleBrand, setBicycleBrand] = useState('');
  const [bicycleModel, setBicycleModel] = useState('');
  const [bicycleType, setBicycleType] = useState('Standard E-Bike');
  const [problemCategory, setProblemCategory] = useState<RepairCategory>(defaultCat);
  const [problemDescription, setProblemDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState(todayStr);
  const [preferredTime, setPreferredTime] = useState('09:00 - 11:00');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<RepairBookingDTO | null>(null);

  const photoPreviews = useMemo(
    () => photos.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [photos]
  );

  useEffect(() => {
    return () => {
      for (const p of photoPreviews) URL.revokeObjectURL(p.url);
    };
  }, [photoPreviews]);

  const categoryIcon = (cat: RepairCategory) => {
    switch (cat) {
      case 'BATTERY_INSPECTION':
        return <Battery className="h-4 w-4 shrink-0" />;
      case 'BATTERY_REPLACEMENT':
        return <BatteryCharging className="h-4 w-4 shrink-0" />;
      case 'BATTERY_CHARGING':
      case 'CHARGER_REPAIR':
        return <PlugZap className="h-4 w-4 shrink-0" />;
      case 'MOTOR_REPAIR':
        return <Cpu className="h-4 w-4 shrink-0" />;
      case 'CONTROLLER_REPAIR':
        return <Sliders className="h-4 w-4 shrink-0" />;
      case 'ELECTRICAL_WIRING':
        return <Cable className="h-4 w-4 shrink-0" />;
      case 'BRAKE_REPAIR':
        return <Disc className="h-4 w-4 shrink-0" />;
      case 'TIRE_REPLACEMENT':
        return <CircleDot className="h-4 w-4 shrink-0" />;
      case 'DISPLAY_PANEL_REPAIR':
        return <Monitor className="h-4 w-4 shrink-0" />;
      case 'THROTTLE_REPAIR':
        return <Gauge className="h-4 w-4 shrink-0" />;
      case 'FULL_MAINTENANCE':
        return <Wrench className="h-4 w-4 shrink-0" />;
      default:
        return <HelpCircle className="h-4 w-4 shrink-0" />;
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    const valid = selected.filter((f) => ['image/jpeg', 'image/png', 'image/webp'].includes(f.type));
    if (valid.length !== selected.length) {
      notify(
        lang === 'km'
          ? 'អនុញ្ញាតតែរូបភាព JPEG, PNG ឬ WebP ប៉ុណ្ណោះ'
          : 'Only JPEG, PNG, and WebP images are permitted',
        'error'
      );
    }
    setPhotos((prev) => [...prev, ...valid].slice(0, 5));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('customerName', customerName);
      formData.append('phone', phone);
      formData.append('bicycleBrand', bicycleBrand);
      formData.append('bicycleModel', bicycleModel);
      formData.append('bicycleType', bicycleType);
      formData.append('problemCategory', problemCategory);
      formData.append('problemDescription', problemDescription);
      formData.append('preferredDate', preferredDate);
      formData.append('preferredTime', preferredTime);
      if (additionalNotes.trim()) formData.append('additionalNotes', additionalNotes);
      for (const file of photos) {
        formData.append('photos', file);
      }

      const booking = await apiRequest<RepairBookingDTO>('/repairs', {
        method: 'POST',
        body: formData,
        isFormData: true
      });
      setSubmittedBooking(booking);
      notify(
        lang === 'km'
          ? `ការកក់ជោគជ័យ! លេខកូដ: ${booking.bookingNumber}`
          : `Booking submitted! Reference: ${booking.bookingNumber}`,
        'success'
      );
    } catch (err) {
      notify(err instanceof Error ? err.message : t.common.errorGeneric, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedBooking) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-14">
        <div className="rounded-3xl border border-[#10B981]/40 bg-[#14221B] p-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#064E3B] text-[#34D399]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-white">
            {lang === 'km' ? 'បានទទួលការកក់សេវាជួសជុលជោគជ័យ!' : 'Repair Booking Confirmed!'}
          </h1>
          <p className="mt-2 text-sm text-[#A7B5AC]">
            {lang === 'km'
              ? 'សូមរក្សាទុកលេខកូដខាងក្រោមដើម្បីតាមដានស្ថានភាពជួសជុលរបស់លោកអ្នក៖'
              : 'Save your unique booking number below to track inspection and repair progress:'}
          </p>

          <div className="mt-6 rounded-2xl border border-[#10B981]/30 bg-[#050B08] p-5">
            <p className="text-xs uppercase tracking-widest text-[#A7B5AC]">Booking Reference</p>
            <p className="mt-1 text-2xl font-extrabold tracking-wider text-[#34D399]">
              {submittedBooking.bookingNumber}
            </p>
            <p className="mt-2 text-xs text-[#A7B5AC]">
              {submittedBooking.bicycleBrand} {submittedBooking.bicycleModel} •{' '}
              {t.repairCategories[submittedBooking.problemCategory]}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={`/repairs/track?bookingNumber=${encodeURIComponent(submittedBooking.bookingNumber)}&phone=${encodeURIComponent(submittedBooking.phone)}`}
              className="rounded-xl bg-[#10B981] px-6 py-3 text-sm font-bold text-[#050B08] hover:bg-[#34D399]"
            >
              {t.buttons.checkStatus}
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedBooking(null);
                setPhotos([]);
                setProblemDescription('');
              }}
              className="rounded-xl border border-white/15 px-5 py-3 text-sm font-semibold text-white"
            >
              {t.buttons.bookRepair}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <SeoHead
        title={t.buttons.bookRepair}
        description="Book electric bicycle repair service online at VONG ELECTRONICS Cambodia"
        canonicalPath="/repairs/book"
      />

      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#34D399]">
          <Wrench className="h-4 w-4" />
          VONG ELECTRONICS
        </span>
        <h1 className="mt-2 text-3xl font-extrabold text-white">{t.buttons.bookRepair}</h1>
        <p className="mt-1.5 text-sm text-[#A7B5AC]">
          {lang === 'km'
            ? 'បំពេញព័ត៌មានកង់អាគុយ និងបញ្ហារបស់លោកអ្នក ដើម្បីទទួលលេខកូដតាមដានភ្លាមៗ'
            : 'Provide your electric bicycle details and issue description to receive an instant tracking reference.'}
        </p>
      </div>

      <div className="mb-8 grid max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <VideoShowcaseCard
          kind="repair"
          orientation="portrait"
          src={settings.repairVideoUrl || '/videos/real-motor-repair.mp4'}
          poster="/videos/real-motor-repair.jpg"
          badge="1:18 • Motor Repair"
          title={t.home.repairVideoTitle}
          description={t.home.repairVideoDesc}
          facebookPermalink="https://www.facebook.com/reel/1128230959985819/"
        />
        <VideoShowcaseCard
          kind="repair"
          orientation="portrait"
          src="/videos/real-battery-replace.mp4"
          poster="/videos/real-battery-replace.jpg"
          badge="2:10 • 72V 25Ah"
          title={lang === 'km' ? 'ផ្លាស់ប្ដូរអាគុយថ្មី 72V 25Ah' : '72V 25Ah Battery Replacement'}
          description={
            lang === 'km'
              ? 'មកផ្លាស់ប្ដូរអាគុយថ្មី 72v25Ah នៅ Vong Electronic។'
              : '72V 25Ah battery upgrade & diagnostics.'
          }
          facebookPermalink="https://www.facebook.com/reel/1472719658387399/"
        />
      </div>

      <form
        onSubmit={handleSubmit}
        className="ios-card space-y-6 rounded-[28px] p-6 sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="repair-customer-name" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'ឈ្មោះអតិថិជន *' : 'Customer Name *'}
            </label>
            <input
              id="repair-customer-name"
              name="customerName"
              type="text"
              required
              minLength={2}
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="repair-phone" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'លេខទូរស័ព្ទ *' : 'Phone Number *'}
            </label>
            <input
              id="repair-phone"
              name="phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="098578910"
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="repair-bike-brand" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'ម៉ាកកង់អាគុយ *' : 'Bicycle Brand *'}
            </label>
            <input
              id="repair-bike-brand"
              name="bicycleBrand"
              type="text"
              required
              value={bicycleBrand}
              onChange={(e) => setBicycleBrand(e.target.value)}
              placeholder="e.g. Tailg, Yadea, Giant"
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="repair-bike-model" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'ម៉ូដែល' : 'Bicycle Model'}
            </label>
            <input
              id="repair-bike-model"
              name="bicycleModel"
              type="text"
              value={bicycleModel}
              onChange={(e) => setBicycleModel(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="repair-bike-type" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'ប្រភេទកង់ *' : 'Bicycle Type *'}
            </label>
            <select
              id="repair-bike-type"
              name="bicycleType"
              value={bicycleType}
              onChange={(e) => setBicycleType(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            >
              <option value="Standard E-Bike">
                {lang === 'km' ? 'កង់អាគុយស្តង់ដារ' : 'Standard E-Bike'}
              </option>
              <option value="Folding E-Bike">
                {lang === 'km' ? 'កង់អាគុយបត់បាន' : 'Folding E-Bike'}
              </option>
              <option value="Electric Scooter">
                {lang === 'km' ? 'ស្គូតឺអាគុយ' : 'Electric Scooter'}
              </option>
              <option value="City E-Bike">
                {lang === 'km' ? 'កង់អាគុយជិះក្នុងក្រុង' : 'City E-Bike'}
              </option>
              <option value="Other">
                {lang === 'km' ? 'ផ្សេងៗ' : 'Other'}
              </option>
            </select>
          </div>
        </div>

        <div>
          <span className="mb-2 block text-xs font-semibold text-[#A7B5AC]">
            {lang === 'km' ? 'ជ្រើសរើសប្រភេទបញ្ហា *' : 'Select Problem Category *'}
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {REPAIR_CATEGORIES.map((cat) => {
              const selected = problemCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setProblemCategory(cat)}
                  className={`ios-press flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    selected
                      ? 'border-[#10B981] bg-[#064E3B] text-white shadow-[0_0_16px_rgba(16,185,129,0.2)]'
                      : 'border-white/10 bg-[#08100C]/85 text-[#A7B5AC] hover:border-[#10B981]/40 hover:text-white'
                  }`}
                >
                  <span className={selected ? 'text-[#34D399]' : 'text-[#10B981]'}>
                    {categoryIcon(cat)}
                  </span>
                  <span className="line-clamp-2">{t.repairCategories[cat]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="repair-description" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
            {lang === 'km' ? 'ពណ៌នាបញ្ហាលម្អិត *' : 'Problem Description *'}
          </label>
          <textarea
            id="repair-description"
            name="problemDescription"
            rows={4}
            required
            minLength={5}
            value={problemDescription}
            onChange={(e) => setProblemDescription(e.target.value)}
            placeholder={
              lang === 'km'
                ? 'សូមរៀបរាប់អំពីអាការៈកង់អាគុយរបស់លោកអ្នក...'
                : 'Describe the issue, noises, battery symptoms, or error codes...'
            }
            className="ios-input w-full px-4 py-2.5 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="repair-date" className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#A7B5AC]">
              <Calendar className="h-3.5 w-3.5 text-[#34D399]" />
              {lang === 'km' ? 'ថ្ងៃណាត់ជួប *' : 'Preferred Appointment Date *'}
            </label>
            <input
              id="repair-date"
              name="preferredDate"
              type="date"
              required
              min={todayStr}
              value={preferredDate}
              onChange={(e) => setPreferredDate(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label htmlFor="repair-time" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
              {lang === 'km' ? 'ម៉ោងណាត់ជួប *' : 'Preferred Time *'}
            </label>
            <select
              id="repair-time"
              name="preferredTime"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              className="ios-input w-full px-4 py-2.5 text-sm text-white"
            >
              <option value="08:00 - 10:00">08:00 - 10:00</option>
              <option value="09:00 - 11:00">09:00 - 11:00</option>
              <option value="11:00 - 13:00">11:00 - 13:00</option>
              <option value="13:30 - 15:30">13:30 - 15:30</option>
              <option value="15:30 - 17:30">15:30 - 17:30</option>
            </select>
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
            {lang === 'km'
              ? 'ផ្ទុករូបភាពកង់អាគុយ (អតិបរមា ៥ រូប, JPEG/PNG/WebP)'
              : 'Upload Bicycle Photos (max 5 images, JPEG/PNG/WebP)'}
          </span>
          <label
            htmlFor="repair-photos"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-[16px] border border-dashed border-[#10B981]/40 bg-[#08100C] p-4 text-sm text-[#A7B5AC] hover:border-[#34D399] hover:text-white"
          >
            <ImagePlus className="h-5 w-5 text-[#34D399]" />
            <span>{lang === 'km' ? 'ជ្រើសរើសរូបភាព' : 'Select photos'}</span>
            <input
              id="repair-photos"
              name="photos"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
          {photoPreviews.length > 0 && (
            <div className="mt-3 grid grid-cols-3 gap-2.5 sm:grid-cols-5">
              {photoPreviews.map(({ file, url }, idx) => (
                <div
                  key={idx}
                  className="group relative aspect-square overflow-hidden rounded-2xl border border-white/15 bg-[#14221B]"
                >
                  <img src={url} alt={file.name} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                    className="absolute right-1.5 top-1.5 rounded-full bg-black/75 p-1 text-red-400 hover:text-red-300"
                    aria-label="Remove photo"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="repair-additional-notes" className="mb-1.5 block text-xs font-semibold text-[#A7B5AC]">
            {lang === 'km' ? 'កំណត់ចំណាំបន្ថែម' : 'Additional Notes'}
          </label>
          <input
            id="repair-additional-notes"
            name="additionalNotes"
            type="text"
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            className="ios-input w-full px-4 py-2.5 text-sm text-white"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="ios-press w-full rounded-full bg-[#10B981] py-3.5 text-sm font-extrabold text-[#050B08] transition hover:bg-[#34D399] disabled:opacity-50"
        >
          {submitting ? t.common.loading : t.buttons.bookRepair}
        </button>
      </form>
    </div>
  );
}
