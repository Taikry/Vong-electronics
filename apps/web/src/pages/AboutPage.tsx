import { Link } from 'react-router-dom';
import { BatteryCharging, ShieldCheck, Wrench } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { FounderCard } from '../components/FounderCard';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { SeoHead } from '../lib/seo';

export function AboutPage() {
  const { lang, pick, t } = useI18n();
  const { settings } = useSettings();
  const address = pick(settings.streetAddressKm, settings.streetAddressEn);
  const hours = pick(settings.businessHoursKm, settings.businessHoursEn);

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <SeoHead
        title={t.nav.about}
        description={`${settings.businessName} - ${settings.taglineEn}`}
        canonicalPath="/about"
      />

      <div className="ios-card rounded-[28px] p-8 sm:p-12">
        <div className="mb-6">
          <BrandLogo variant="emblem" />
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">{settings.businessName}</h1>
        <p className="mt-4 text-lg text-[#34D399]">
          {lang === 'km' ? settings.taglineKm : settings.taglineEn}
        </p>
        <p className="mt-4 leading-relaxed text-[#A7B5AC]">
          {lang === 'km'
            ? 'VONG ELECTRONICS គឺជាមជ្ឈមណ្ឌលលក់កង់អាគុយ អាគុយ គ្រឿងបន្លាស់ និងផ្តល់សេវាកម្មជួសជុលកង់អាគុយគ្រប់ប្រភេទនៅកម្ពុជា ដោយផ្តោតលើគុណភាព តម្លាភាព និងទំនុកចិត្ត។'
            : 'VONG ELECTRONICS is a dedicated electric bicycle sales, battery, spare parts, and specialist repair center in Cambodia committed to honest specifications, quality diagnostics, and dependable customer service.'}
        </p>

        {(address || hours) && (
          <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-white/10 bg-[#050B08] p-5 text-sm sm:grid-cols-2">
            {address && (
              <div>
                <p className="text-xs font-bold uppercase text-[#34D399]">
                  {lang === 'km' ? 'អាសយដ្ឋាន' : 'Address'}
                </p>
                <p className="mt-1 text-white">{address}</p>
              </div>
            )}
            {hours && (
              <div>
                <p className="text-xs font-bold uppercase text-[#34D399]">
                  {lang === 'km' ? 'ម៉ោងបើកដំណើរការ' : 'Business Hours'}
                </p>
                <p className="mt-1 text-white">{hours}</p>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-[#10B981]/15 bg-[#14221B] p-6">
          <BatteryCharging className="h-7 w-7 text-[#34D399]" />
          <h2 className="mt-4 text-lg font-bold text-white">
            {lang === 'km' ? 'ផលិតផល និងអាគុយ' : 'E-Bikes & Batteries'}
          </h2>
          <p className="mt-2 text-sm text-[#A7B5AC]">
            {lang === 'km'
              ? 'លក់កង់អាគុយ អាគុយលីចូម អាគុយស្ងួត ម៉ូទ័រ ដុំភ្លើង និងឆ្នាំងសាក។'
              : 'Electric bicycles, lithium & lead-acid batteries, controllers, and chargers.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#10B981]/15 bg-[#14221B] p-6">
          <Wrench className="h-7 w-7 text-[#34D399]" />
          <h2 className="mt-4 text-lg font-bold text-white">
            {lang === 'km' ? 'ជាងជួសជុលជំនាញ' : 'Specialist Repairs'}
          </h2>
          <p className="mt-2 text-sm text-[#A7B5AC]">
            {lang === 'km'
              ? 'សេវាកម្មជួសជុលប្រព័ន្ធអគ្គិសនី ម៉ូទ័រ កុងទ័រ ហ្វ្រាំង និងថែទាំទាំងមូល។'
              : 'Full diagnostics across wiring, hub motors, controllers, throttles, and displays.'}
          </p>
        </div>

        <div className="rounded-2xl border border-[#10B981]/15 bg-[#14221B] p-6">
          <ShieldCheck className="h-7 w-7 text-[#34D399]" />
          <h2 className="mt-4 text-lg font-bold text-white">
            {lang === 'km' ? 'តម្លាភាព និងទំនុកចិត្ត' : 'Transparent Tracking'}
          </h2>
          <p className="mt-2 text-sm text-[#A7B5AC]">
            {lang === 'km'
              ? 'តាមដានស្ថានភាពជួសជុល និងប្រវត្តិបញ្ជាទិញច្បាស់លាស់។'
              : 'Live order and repair progress visibility with verified service records.'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="ios-card aspect-[4/3] overflow-hidden rounded-[20px] p-1">
            <img
              src={`/images/showroom/${String(n).padStart(2, '0')}.jpg`}
              alt={`VONG ELECTRONICS store showcase ${n}`}
              loading="lazy"
              className="h-full w-full rounded-[16px] object-cover"
            />
          </div>
        ))}
      </div>

      <FounderCard />

      <div className="flex flex-wrap gap-3">
        <Link to="/shop" className="rounded-xl bg-[#10B981] px-6 py-3 text-sm font-bold text-[#050B08]">
          {t.hero.ctaShop}
        </Link>
        <Link
          to="/contact"
          className="rounded-xl border border-[#10B981]/40 px-6 py-3 text-sm font-bold text-white"
        >
          {t.buttons.contactUs}
        </Link>
      </div>
    </div>
  );
}
