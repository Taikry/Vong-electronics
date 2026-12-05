import { useSettings } from '../contexts/SettingsContext';

interface BrandLogoProps {
  variant?: 'full' | 'icon' | 'emblem';
  tone?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ variant = 'full', tone = 'dark', className = '' }: BrandLogoProps) {
  const { settings } = useSettings();

  if (settings.logoUrl && variant !== 'icon') {
    return (
      <div className={`flex items-center gap-2.5 ${className}`}>
        <img
          src={settings.logoUrl}
          alt={settings.businessName}
          className="h-10 w-auto rounded-xl object-contain"
        />
        {variant === 'full' && (
          <span
            className={`font-extrabold tracking-wide ${
              tone === 'light' ? 'text-[#050B08]' : 'text-white'
            }`}
          >
            {settings.businessName}
          </span>
        )}
      </div>
    );
  }

  if (variant === 'emblem') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-[20px] bg-gradient-to-b from-[#F5F9FB] to-[#E2ECEF] px-5 py-3 shadow-lg ring-1 ring-white/40 ${className}`}
      >
        <img
          src="/vong-logo-light.png"
          alt="VONG ELECTRONIC Official Logo"
          className="h-20 w-auto object-contain sm:h-24"
        />
      </div>
    );
  }

  const isLight = tone === 'light';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="flex h-10 w-11 shrink-0 items-center justify-center rounded-[14px] bg-gradient-to-b from-[#F4F8FA] to-[#E1ECEF] p-1 shadow-md ring-1 ring-white/30">
        <img
          src="/vong-icon.png"
          alt={variant === 'icon' ? settings.businessName : ''}
          className="h-full w-full object-contain"
        />
      </div>

      {variant === 'full' && (
        <div className="flex flex-col leading-none">
          <span
            className={`text-base font-extrabold tracking-wider sm:text-lg ${
              isLight ? 'text-[#050B08]' : 'text-white'
            }`}
          >
            VONG
          </span>
          <span className="mt-0.5 text-[10px] font-bold tracking-[0.24em] text-[#34D399]">
            ELECTRONICS
          </span>
        </div>
      )}
    </div>
  );
}
