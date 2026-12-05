import { Link } from 'react-router-dom';
import { CheckCircle2, Search, Wrench } from 'lucide-react';
import { REPAIR_CATEGORIES } from '@vong/shared';
import { VideoShowcaseCard } from '../components/VideoShowcase';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { SeoHead } from '../lib/seo';

export function RepairServicesPage() {
  const { lang, t } = useI18n();
  const { settings } = useSettings();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12">
      <SeoHead
        title={t.nav.repairServices}
        description={`${t.home.repairsTitle} - VONG ELECTRONICS Cambodia`}
        canonicalPath="/repairs"
      />

      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
        <div className="ios-card rounded-[28px] p-8 sm:p-10 lg:col-span-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#064E3B] px-3.5 py-1 text-xs font-bold text-[#34D399]">
            <Wrench className="h-3.5 w-3.5" />
            {t.nav.repairServices}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold text-white sm:text-4xl">
            {t.home.repairsTitle}
          </h1>
          <p className="mt-3 max-w-2xl text-base text-[#A7B5AC]">{t.home.repairsSubtitle}</p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/repairs/book"
              className="ios-press rounded-full bg-[#10B981] px-6 py-3 text-sm font-extrabold text-[#050B08] hover:bg-[#34D399]"
            >
              {t.buttons.bookRepair}
            </Link>
            <Link
              to="/repairs/track"
              className="ios-press inline-flex items-center gap-2 rounded-full border border-[#10B981]/40 bg-[#14221B] px-6 py-3 text-sm font-bold text-white hover:border-[#34D399]"
            >
              <Search className="h-4 w-4 text-[#34D399]" />
              {t.nav.repairTrack}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-6">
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
            title={
              lang === 'km'
                ? 'ផ្លាស់ប្ដូរអាគុយថ្មី 72V 25Ah'
                : '72V 25Ah Battery Replacement'
            }
            description={
              lang === 'km'
                ? 'មកផ្លាស់ប្ដូរអាគុយថ្មី 72v25Ah — សេវាដំឡើង និងត្រួតពិនិត្យផ្ទាល់នៅ Vong Electronic។'
                : '72V 25Ah electric bicycle battery replacement & testing.'
            }
            facebookPermalink="https://www.facebook.com/reel/1472719658387399/"
          />
        </div>
      </div>

      <h2 className="mt-12 text-2xl font-extrabold text-white">
        {lang === 'km' ? 'ប្រភេទសេវាជួសជុលទាំង ១៣ ផ្នែក' : 'All 13 Specialized Repair Services'}
      </h2>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {REPAIR_CATEGORIES.map((category) => (
          <Link
            key={category}
            to={`/repairs/book?category=${category}`}
            className="card-elevated flex items-center justify-between gap-3 rounded-2xl p-5 transition hover:-translate-y-0.5"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#064E3B] text-[#34D399]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="font-bold text-white">{t.repairCategories[category]}</span>
            </div>
            <span className="text-xs font-semibold text-[#34D399]">{t.buttons.bookRepair} →</span>
          </Link>
        ))}
      </div>

      <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-3">
        {t.home.howRepairSteps.map((step) => (
          <div key={step.step} className="rounded-2xl border border-[#10B981]/20 bg-[#14221B] p-6">
            <span className="text-xs font-extrabold tracking-widest text-[#10B981]">
              STEP {step.step}
            </span>
            <h3 className="mt-2 text-lg font-bold text-white">{step.title}</h3>
            <p className="mt-2 text-sm text-[#A7B5AC]">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
