import { Code2, ExternalLink, MapPin, Sparkles, UserCheck } from 'lucide-react';
import { useI18n } from '../i18n';

const FOUNDER_LINKS = [
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/share/1EHHBwnawD/?mibextid=wwXIfr',
    tone: 'border-cyan-400/35 bg-cyan-500/12 text-cyan-300 hover:border-cyan-300'
  },
  {
    label: 'About Me',
    href: 'https://tinyurl.com/HengTaikry',
    tone: 'border-emerald-400/35 bg-emerald-500/12 text-[#34D399] hover:border-emerald-300'
  },
  {
    label: 'TikTok',
    href: 'https://www.tiktok.com/@hengtaikry',
    tone: 'border-amber-400/35 bg-amber-500/12 text-amber-300 hover:border-amber-300'
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@hengtaikryreaction?si=C7rdrx34MxXxzFd7',
    tone: 'border-rose-400/35 bg-rose-500/12 text-rose-300 hover:border-rose-300'
  }
] as const;

export function FounderCard() {
  const { lang } = useI18n();

  return (
    <div id="founder" className="ios-card ev-glow-rim overflow-hidden rounded-[28px] p-6 sm:p-8">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative shrink-0 self-start sm:self-auto">
            <div className="rounded-[24px] bg-gradient-to-br from-[#10B981] via-[#06B6D4] to-[#F59E0B] p-[2.5px] shadow-[0_0_28px_rgba(34,211,238,0.28)]">
              <img
                src="/images/heng-taikry.jpg"
                alt="Heng Taikry — Developer & Founder"
                className="h-24 w-24 rounded-[22px] object-cover sm:h-28 sm:w-28"
              />
            </div>
            <span className="photo-overlay-light absolute -bottom-2 -right-2 inline-flex items-center gap-1 rounded-full border border-cyan-300/40 bg-[#064E3B] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow">
              <Code2 className="h-3 w-3 text-[#34D399]" />
              DEV
            </span>
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-cyan-300">
                <Sparkles className="h-3 w-3 text-amber-300" />
                {lang === 'km' ? 'អ្នកអភិវឌ្ឍន៍ និងស្ថាបនិក' : 'Developer & Founder'}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#08100C]/85 px-2.5 py-0.5 text-[11px] font-semibold text-[#A7B5AC]">
                <MapPin className="h-3 w-3 text-[#34D399]" />
                {lang === 'km' ? 'ភ្នំពេញ' : 'Phnom Penh'}
              </span>
            </div>

            <h3 className="ev-text-gradient mt-2.5 text-2xl font-extrabold sm:text-3xl">
              Heng Taikry
            </h3>

            <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A7B5AC] sm:text-sm">
              <UserCheck className="h-4 w-4 text-[#34D399]" />
              Digital creator · Business · Design &amp; fashion
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 md:max-w-xs md:justify-end">
          {FOUNDER_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`ios-press inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${item.tone}`}
            >
              {item.label}
              <ExternalLink className="h-3 w-3" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
