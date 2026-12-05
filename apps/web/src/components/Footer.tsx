import { Link } from 'react-router-dom';
import { ArrowUp, Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  const { settings } = useSettings();
  const { lang, pick, t } = useI18n();

  const address = pick(settings.streetAddressKm, settings.streetAddressEn);
  const hours = pick(settings.businessHoursKm, settings.businessHoursEn);

  return (
    <footer className="no-print border-t border-[#10B981]/20 bg-[#050B08] pb-20 pt-14 md:pb-10">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <BrandLogo variant="emblem" />
          <p className="mt-4 text-sm leading-relaxed text-[#A7B5AC]">
            {lang === 'km' ? settings.taglineKm : settings.taglineEn}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#34D399]">
            {t.nav.products}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#A7B5AC]">
            <li><Link to="/electric-bicycles" className="hover:text-white">{t.nav.electricBicycles}</Link></li>
            <li><Link to="/batteries" className="hover:text-white">{t.nav.batteries}</Link></li>
            <li><Link to="/spare-parts" className="hover:text-white">{t.nav.spareParts}</Link></li>
            <li><Link to="/accessories" className="hover:text-white">{t.nav.accessories}</Link></li>
            <li><Link to="/shop" className="hover:text-white">{t.shop.allProducts}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#34D399]">
            {t.nav.repairServices}
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#A7B5AC]">
            <li><Link to="/repairs" className="hover:text-white">{t.nav.repairServices}</Link></li>
            <li><Link to="/repairs/book" className="hover:text-white">{t.buttons.bookRepair}</Link></li>
            <li><Link to="/repairs/track" className="hover:text-white">{t.nav.repairTrack}</Link></li>
            <li><Link to="/orders" className="hover:text-white">{t.nav.orders}</Link></li>
            <li><Link to="/faq" className="hover:text-white">{t.nav.faq}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#34D399]">
            {t.nav.contact}
          </h3>
          <ul className="mt-4 space-y-3 text-sm text-[#A7B5AC]">
            <li>
              <a href={`tel:${settings.phone}`} className="inline-flex items-center gap-2 text-white hover:text-[#34D399]">
                <Phone className="h-4 w-4 text-[#10B981]" />
                {settings.phone}
              </a>
            </li>
            <li>
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#34D399]"
              >
                <MessageCircle className="h-4 w-4 text-[#10B981]" />
                Telegram <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            <li>
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#34D399]"
              >
                <ExternalLink className="h-4 w-4 text-[#10B981]" />
                Facebook
              </a>
            </li>
            <li>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-[#34D399]"
              >
                <MapPin className="h-4 w-4 text-[#10B981]" />
                Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            </li>
            {settings.email && (
              <li className="inline-flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#10B981]" />
                <span>{settings.email}</span>
              </li>
            )}
            {address && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{address}</span>
              </li>
            )}
            {hours && (
              <li className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" />
                <span>{hours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-4 border-t border-white/10 px-4 pt-6 text-xs text-[#A7B5AC] sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
          <p>© {new Date().getFullYear()} {settings.businessName}. Cambodia.</p>
          <a
            href="https://www.facebook.com/share/1EHHBwnawD/?mibextid=wwXIfr"
            target="_blank"
            rel="noopener noreferrer"
            className="ios-press inline-flex items-center gap-2 rounded-full border border-cyan-400/25 bg-[#101A15] px-2.5 py-1 text-[11px] font-semibold text-white hover:border-cyan-300"
          >
            <img
              src="/images/heng-taikry.jpg"
              alt="Heng Taikry"
              className="h-4 w-4 rounded-full object-cover"
            />
            <span>
              {lang === 'km' ? 'អភិវឌ្ឍដោយ' : 'Built by'}{' '}
              <strong className="text-cyan-300">Heng Taikry</strong>
            </span>
          </a>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Link to="/about" className="hover:text-white">{t.nav.about}</Link>
          <Link to="/privacy-policy" className="hover:text-white">
            {lang === 'km' ? 'គោលការណ៍ឯកជនភាព' : 'Privacy Policy'}
          </Link>
          <Link to="/terms" className="hover:text-white">
            {lang === 'km' ? 'លក្ខខណ្ឌប្រើប្រាស់' : 'Terms & Conditions'}
          </Link>
          <Link to="/admin/login" className="hover:text-[#34D399]">
            {t.nav.admin}
          </Link>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="ios-press inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#101A15] px-3 py-1 font-semibold text-[#34D399] hover:border-[#10B981]"
          >
            <ArrowUp className="h-3 w-3" />
            {lang === 'km' ? 'ឡើងលើ' : 'Top'}
          </button>
        </div>
      </div>
    </footer>
  );
}
