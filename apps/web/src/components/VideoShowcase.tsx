import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Film, Pause, Play, Volume2, VolumeX, Wrench, Zap } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';

interface VideoCardProps {
  src: string;
  poster?: string;
  title: string;
  description: string;
  badge: string;
  facebookPermalink?: string;
  ctaTo?: string;
  ctaLabel?: string;
  kind: 'ebike' | 'repair';
  orientation?: 'portrait' | 'landscape';
}

function getYouTubeEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
    }
    if (u.hostname === 'youtu.be') {
      const id = u.pathname.replace(/^\//, '');
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
  } catch {
    return null;
  }
  return null;
}

function getFacebookEmbedUrl(raw: string): string | null {
  try {
    const u = new URL(raw);
    if (u.hostname.includes('facebook.com')) {
      return `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(raw)}&show_text=false&width=360`;
    }
  } catch {
    return null;
  }
  return null;
}

function formatVideoTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function VideoShowcaseCard({
  src,
  poster,
  title,
  description,
  badge,
  facebookPermalink,
  ctaTo,
  ctaLabel,
  kind,
  orientation = 'portrait'
}: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const ytEmbed = getYouTubeEmbedUrl(src);
  const fbEmbed = getFacebookEmbedUrl(src);
  const isPortrait = orientation === 'portrait' && !ytEmbed;

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play();
    } else {
      el.pause();
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <article className="ios-card group flex flex-col overflow-hidden rounded-[26px] p-3.5 sm:p-4">
      <div
        className={`relative overflow-hidden rounded-[20px] border border-white/10 bg-[#050B08] ${
          isPortrait ? 'aspect-[9/15]' : 'aspect-video'
        }`}
      >
        {ytEmbed ? (
          <iframe
            src={ytEmbed}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : fbEmbed ? (
          <iframe
            src={fbEmbed}
            title={title}
            className="h-full w-full border-0"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              playsInline
              preload="metadata"
              onClick={togglePlay}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onEnded={() => setPlaying(false)}
              onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
              onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime || 0)}
              className="h-full w-full cursor-pointer object-cover bg-black"
            />

            {/* Top-left Reels Pill Badge */}
            <div
              className={`photo-overlay-light pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold backdrop-blur-md ${
                kind === 'ebike'
                  ? 'border-cyan-400/35 bg-[#050B08]/80 text-cyan-300'
                  : 'border-amber-400/35 bg-[#050B08]/80 text-amber-300'
              }`}
            >
              {kind === 'ebike' ? <Zap className="h-3.5 w-3.5" /> : <Wrench className="h-3.5 w-3.5" />}
              {badge}
            </div>

            {/* Center Reels Glass Play Overlay with Pulsing Ring */}
            {!playing && (
              <button
                type="button"
                onClick={togglePlay}
                aria-label={`Play ${title}`}
                className="photo-overlay-light ios-press group/play absolute left-1/2 top-1/2 flex h-15 w-15 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-cyan-300/60 bg-gradient-to-br from-[#10B981]/90 to-[#06B6D4]/90 text-[#04100B] shadow-[0_0_32px_rgba(34,211,238,0.45)] backdrop-blur-xl transition hover:scale-110"
              >
                <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-cyan-400/35" />
                <Play className="relative ml-0.5 h-6 w-6 fill-current" />
              </button>
            )}

            {/* Custom Reels Bottom Bar */}
            <div className="photo-overlay-light absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-2.5 pt-8">
              <div className="mb-2 h-1 w-full overflow-hidden rounded-full bg-white/20">
                <div
                  className="h-full rounded-full bg-[#10B981] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2 text-[11px] font-semibold text-white">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={playing ? 'Pause' : 'Play'}
                  className="ios-press inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2.5 py-1 backdrop-blur-md hover:border-[#10B981]"
                >
                  {playing ? <Pause className="h-3 w-3 text-[#34D399]" /> : <Play className="h-3 w-3 text-[#34D399]" />}
                  <span>
                    {formatVideoTime(currentTime)}
                    {duration > 0 ? ` / ${formatVideoTime(duration)}` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={muted ? 'Unmute' : 'Mute'}
                  className="ios-press flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md hover:border-[#10B981] hover:text-[#34D399]"
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-4 flex flex-1 flex-col justify-between gap-3 px-1">
        <div>
          <h3 className="flex items-start gap-2 text-sm font-extrabold text-white sm:text-base">
            <Play className="mt-1 h-4 w-4 shrink-0 text-[#34D399]" />
            <span>{title}</span>
          </h3>
          <p className="mt-1.5 text-xs leading-relaxed text-[#A7B5AC]">{description}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {ctaTo && ctaLabel && (
            <Link
              to={ctaTo}
              className="ios-press inline-flex items-center justify-center rounded-full bg-[#10B981] px-4 py-2 text-xs font-extrabold text-[#050B08] hover:bg-[#34D399]"
            >
              {ctaLabel}
            </Link>
          )}
          {facebookPermalink && (
            <a
              href={facebookPermalink}
              target="_blank"
              rel="noopener noreferrer"
              className="ios-press inline-flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-[#A7B5AC] hover:text-white"
            >
              Facebook <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function DualVideoShowcaseSection() {
  const { settings } = useSettings();
  const { lang, t } = useI18n();
  const [activeTab, setActiveTab] = useState<'all' | 'ebike' | 'repair'>('all');

  const ebikeSrc = settings.ebikeVideoUrl || '/videos/real-ebike-care.mp4';
  const repairSrc = settings.repairVideoUrl || '/videos/real-motor-repair.mp4';

  const realVideos = [
    {
      id: 'ebike-care',
      category: 'ebike' as const,
      kind: 'ebike' as const,
      src: ebikeSrc,
      poster: '/videos/real-ebike-care.jpg',
      badge: '0:56 • #កង់អាគុយ',
      title: t.home.ebikeVideoTitle,
      description: t.home.ebikeVideoDesc,
      facebookPermalink: 'https://www.facebook.com/reel/41308700072050440/',
      ctaTo: '/electric-bicycles',
      ctaLabel: t.hero.ctaShop
    },
    {
      id: 'battery-replace',
      category: 'repair' as const,
      kind: 'repair' as const,
      src: '/videos/real-battery-replace.mp4',
      poster: '/videos/real-battery-replace.jpg',
      badge: '2:10 • 72V 25Ah',
      title:
        lang === 'km'
          ? 'ផ្លាស់ប្ដូរអាគុយថ្មី 72V 25Ah (Fix កង់អាគុយ)'
          : '72V 25Ah Battery Replacement Service',
      description:
        lang === 'km'
          ? 'មកផ្លាស់ប្ដូរអាគុយថ្មី 72v25Ah — សេវាដំឡើង និងត្រួតពិនិត្យផ្ទាល់នៅ Vong Electronic។'
          : 'Professional 72V 25Ah electric bicycle battery replacement & testing at Vong Electronic.',
      facebookPermalink: 'https://www.facebook.com/reel/1472719658387399/',
      ctaTo: '/repairs/book?category=BATTERY_REPLACEMENT',
      ctaLabel: t.buttons.bookRepair
    },
    {
      id: 'motor-repair',
      category: 'repair' as const,
      kind: 'repair' as const,
      src: repairSrc,
      poster: '/videos/real-motor-repair.jpg',
      badge: '1:18 • Motor Repair',
      title: t.home.repairVideoTitle,
      description: t.home.repairVideoDesc,
      facebookPermalink: 'https://www.facebook.com/reel/1128230959985819/',
      ctaTo: '/repairs/book?category=MOTOR_REPAIR',
      ctaLabel: t.buttons.bookRepair
    },
    {
      id: 'lithium-cells',
      category: 'ebike' as const,
      kind: 'ebike' as const,
      src: '/videos/real-lithium-cells.mp4',
      poster: '/videos/real-lithium-cells.jpg',
      badge: '1:10 • Lithium 21700',
      title:
        lang === 'km'
          ? 'ថ្មលីចូម 3.7V EVE Grade A 21700 5000mAh'
          : 'Lithium Cell 3.7V EVE Grade A 21700 5000mAh',
      description:
        lang === 'km'
          ? 'ថ្មលីចូម 3.7v EVE Grade A 21700 50E 5000mah សម្រាប់អាគុយកង់អាគុយ។'
          : 'Genuine 3.7V EVE Grade A 21700 50E 5000mAh cells available at VONG ELECTRONICS.',
      facebookPermalink: 'https://www.facebook.com/reel/1464797795079823/',
      ctaTo: '/batteries',
      ctaLabel: t.nav.batteries
    }
  ];

  const visibleVideos =
    activeTab === 'all' ? realVideos : realVideos.filter((v) => v.category === activeTab);

  return (
    <section className="mx-auto max-w-7xl px-4 py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#064E3B]/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
            <Film className="h-3.5 w-3.5" />
            VONG ELECTRONIC • REAL VIDEOS
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold text-white sm:text-3xl">
            {t.home.videosTitle}
          </h2>
          <p className="mt-1 text-sm text-[#A7B5AC]">{t.home.videosSubtitle}</p>
        </div>

        {/* iOS Segmented Filter */}
        <div
          className="ios-segmented inline-flex text-xs font-bold"
          role="tablist"
          aria-label="Video Category Switcher"
        >
          {(
            [
              { id: 'all', label: t.shop.allProducts },
              { id: 'ebike', label: t.nav.electricBicycles },
              { id: 'repair', label: t.nav.repairServices }
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`ios-press rounded-full px-3.5 py-1.5 transition ${
                activeTab === tab.id ? 'bg-[#10B981] text-[#050B08]' : 'text-[#A7B5AC] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-5 sm:grid-cols-2 ${
          visibleVideos.length >= 4 ? 'lg:grid-cols-4' : 'mx-auto max-w-4xl lg:grid-cols-2'
        }`}
      >
        {visibleVideos.map((vid) => (
          <VideoShowcaseCard
            key={vid.id}
            kind={vid.kind}
            orientation="portrait"
            src={vid.src}
            poster={vid.poster}
            badge={vid.badge}
            title={vid.title}
            description={vid.description}
            facebookPermalink={vid.facebookPermalink}
            ctaTo={vid.ctaTo}
            ctaLabel={vid.ctaLabel}
          />
        ))}
      </div>
    </section>
  );
}
