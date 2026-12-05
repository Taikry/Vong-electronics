import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Globe,
  Menu,
  MessageCircle,
  Moon,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  Sun,
  User,
  Wrench,
  X,
  Zap
} from 'lucide-react';
import type { ProductDTO } from '@vong/shared';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useTheme } from '../contexts/ThemeContext';
import { useI18n } from '../i18n';
import { apiRequest } from '../lib/api';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const { lang, setLang, pick, t } = useI18n();
  const { currency, setCurrency, formatPrice } = useCurrency();
  const { itemCount, openDrawer } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<ProductDTO[]>([]);
  const [searching, setSearching] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/shop', label: t.nav.products },
    { to: '/electric-bicycles', label: t.nav.electricBicycles },
    { to: '/batteries', label: t.nav.batteries },
    { to: '/spare-parts', label: t.nav.spareParts },
    { to: '/repairs', label: t.nav.repairServices },
    { to: '/repairs/track', label: t.nav.repairTrack },
    { to: '/about', label: t.nav.about },
    { to: '/contact', label: t.nav.contact }
  ];

  useEffect(() => {
    const q = searchTerm.trim();
    if (q.length < 2) {
      setSearchResults([]);
      return;
    }

    let cancelled = false;
    setSearching(true);
    const timer = window.setTimeout(() => {
      apiRequest<ProductDTO[]>(`/products?q=${encodeURIComponent(q)}&pageSize=6`)
        .then((rows) => {
          if (!cancelled) setSearchResults(rows);
        })
        .catch(() => {
          if (!cancelled) setSearchResults([]);
        })
        .finally(() => {
          if (!cancelled) setSearching(false);
        });
    }, 220);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [searchTerm]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
    setSearchOpen(false);
    setSearchResults([]);
  };

  const renderLiveResults = () => {
    if (searchTerm.trim().length < 2) return null;
    if (!searching && searchResults.length === 0) return null;

    return (
      <div className="ios-card mt-2 overflow-hidden rounded-[20px] p-2 shadow-2xl">
        {searching && (
          <p className="px-3 py-2 text-xs text-[#A7B5AC]">{t.common.loading}</p>
        )}
        {searchResults.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.slug}`}
            onClick={() => {
              setSearchOpen(false);
              setMobileOpen(false);
              setSearchResults([]);
            }}
            className="flex items-center justify-between gap-3 rounded-[14px] px-3 py-2 transition hover:bg-[#10B981]/15"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-[#08100C]">
                {p.images[0]?.url ? (
                  <img src={p.images[0].url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-[#34D399]/60">
                    <Zap className="h-4 w-4" />
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-white">{pick(p.nameKm, p.nameEn)}</p>
                <p className="truncate text-[10px] text-[#A7B5AC]">
                  {pick(p.category.nameKm, p.category.nameEn)}
                </p>
              </div>
            </div>
            <span className="shrink-0 text-xs font-extrabold text-[#34D399]">
              {p.effectivePriceUsd > 0 ? formatPrice(p.effectivePriceUsd) : t.shop.contactForPrice}
            </span>
          </Link>
        ))}
      </div>
    );
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 ios-glass">
      {/* Row 1: Compact Utility & Status Strip */}
      <div className="border-b border-white/5 bg-[#040906]/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-1 text-[11px] text-[#A7B5AC]">
          <div className="flex items-center gap-3 overflow-hidden">
            <a
              href={`tel:${settings.phone}`}
              className="ios-press inline-flex shrink-0 items-center gap-1 rounded-full border border-[#10B981]/30 bg-[#064E3B]/50 px-2.5 py-0.5 font-semibold text-[#34D399] hover:bg-[#064E3B]"
            >
              <Phone className="h-3 w-3" />
              {settings.phone}
            </a>
            <span className="hidden truncate sm:inline">
              {lang === 'km' ? settings.taglineKm : settings.taglineEn}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <a
              href={settings.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="ios-press hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-semibold text-white/90 hover:border-[#10B981]/50 hover:text-[#34D399] md:inline-flex"
            >
              <MessageCircle className="h-3 w-3 text-[#34D399]" />
              Telegram
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to Light Showroom' : 'Switch to Dark Mode'}
              title={theme === 'dark' ? 'Light Showroom' : 'Dark Mode'}
              className="ios-press inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#101A15] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:border-[#10B981]"
            >
              {theme === 'dark' ? (
                <Sun className="h-3 w-3 text-[#34D399]" />
              ) : (
                <Moon className="h-3 w-3 text-[#059669]" />
              )}
              <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>

            <div className="ios-segmented inline-flex" role="group" aria-label="Currency">
              {(['USD', 'KHR'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`ios-press rounded-full px-2 py-0.5 text-[10px] font-bold transition ${
                    currency === c
                      ? 'bg-[#10B981] text-[#050B08] shadow-sm'
                      : 'text-[#A7B5AC] hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setLang(lang === 'km' ? 'en' : 'km')}
              className="ios-press inline-flex items-center gap-1 rounded-full border border-white/12 bg-[#101A15] px-2.5 py-0.5 text-[10px] font-semibold text-white hover:border-[#10B981]"
            >
              <Globe className="h-3 w-3 text-[#34D399]" />
              {lang === 'km' ? 'EN' : 'ខ្មែរ'}
            </button>
          </div>
        </div>
      </div>

      {/* Row 2: Compact Single Main Bar (Logo + Inline Nav + Search + Actions) */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-4 py-2.5">
        <Link to="/" aria-label="VONG ELECTRONICS Home" className="ios-press shrink-0">
          <BrandLogo variant="full" tone={theme} />
        </Link>

        {/* Inline Desktop Navigation */}
        <nav
          className="no-scrollbar hidden min-w-0 flex-1 items-center justify-center gap-0.5 overflow-x-auto px-1 lg:flex"
          aria-label="Main Navigation"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `ios-press whitespace-nowrap rounded-full px-2 py-1.5 text-[11.5px] font-semibold transition xl:px-2.5 xl:text-xs ${
                  isActive
                    ? 'border border-[#10B981]/40 bg-[#10B981]/18 text-[#34D399]'
                    : 'text-[#A7B5AC] hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Compact Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Toggle Search"
            className="ios-press hidden h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-[#14221B]/95 text-[#A7B5AC] transition hover:border-[#10B981]/50 hover:text-[#34D399] lg:inline-flex"
          >
            {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
          </button>

          <Link
            to="/repairs/book"
            className="ios-press hidden items-center gap-1.5 rounded-full border border-[#10B981]/45 bg-[#064E3B]/70 px-3 py-2 text-xs font-bold text-[#34D399] transition hover:bg-[#064E3B] sm:inline-flex"
          >
            <Wrench className="h-3.5 w-3.5" />
            <span className="hidden 2xl:inline">{t.buttons.bookRepair}</span>
          </Link>

          <button
            type="button"
            onClick={openDrawer}
            className="ios-press relative inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#14221B]/95 px-2.5 py-2 text-xs font-semibold text-white hover:border-[#10B981]/50 xl:px-3"
            aria-label={t.nav.cart}
          >
            <ShoppingCart className="h-4 w-4 text-[#34D399]" />
            <span className="hidden 2xl:inline">{t.nav.cart}</span>
            {itemCount > 0 && (
              <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-extrabold text-[#050B08]">
                {itemCount}
              </span>
            )}
          </button>

          <Link
            to={user ? '/account' : '/login'}
            className="ios-press inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#14221B]/95 px-2.5 py-2 text-xs font-semibold text-white hover:border-[#10B981]/50 xl:px-3"
          >
            <User className="h-4 w-4 text-[#34D399]" />
            <span className="hidden max-w-[90px] truncate xl:inline">
              {user ? user.fullName : t.nav.login}
            </span>
          </Link>

          {user?.userType === 'STAFF' && (
            <Link
              to="/admin"
              className="ios-press hidden items-center gap-1 rounded-full bg-[#10B981] px-3 py-2 text-xs font-bold text-[#050B08] hover:bg-[#34D399] sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="ios-press rounded-full border border-white/12 bg-[#14221B] p-2 text-white lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Desktop Search Overlay Bar with Live Results */}
      {searchOpen && (
        <div className="hidden border-t border-white/10 bg-[#050B08]/98 px-4 py-3 lg:block">
          <div className="mx-auto max-w-2xl">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <label htmlFor="header-search-desktop" className="sr-only">
                {t.nav.searchPlaceholder}
              </label>
              <input
                id="header-search-desktop"
                name="q"
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="ios-input flex-1 px-4 py-2 text-sm text-white placeholder-[#A7B5AC]"
              />
              <button
                type="submit"
                className="ios-press inline-flex items-center gap-1.5 rounded-full bg-[#10B981] px-5 py-2 text-xs font-extrabold text-[#050B08] hover:bg-[#34D399]"
              >
                <Search className="h-3.5 w-3.5" />
                {lang === 'km' ? 'ស្វែងរក' : 'Search'}
              </button>
            </form>
            {renderLiveResults()}
          </div>
        </div>
      )}

      {/* Mobile iOS Frosted Sheet */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#050B08]/98 px-4 py-4 backdrop-blur-2xl lg:hidden">
          <form onSubmit={handleSearch} className="mb-3">
            <div className="relative">
              <label htmlFor="header-search-mobile" className="sr-only">
                {t.nav.searchPlaceholder}
              </label>
              <input
                id="header-search-mobile"
                name="q"
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={t.nav.searchPlaceholder}
                className="ios-input w-full py-2.5 pl-4 pr-10 text-sm text-white placeholder-[#A7B5AC]"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#34D399]"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
            {renderLiveResults()}
          </form>

          <div className="grid grid-cols-2 gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `ios-press rounded-[16px] border px-3.5 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'border-[#10B981]/40 bg-[#064E3B] text-[#34D399]'
                      : 'border-white/10 bg-[#101A15] text-white/90'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/accessories"
              onClick={() => setMobileOpen(false)}
              className="ios-press rounded-[16px] border border-white/10 bg-[#101A15] px-3.5 py-2.5 text-sm font-medium text-white/90"
            >
              {t.nav.accessories}
            </NavLink>
            <NavLink
              to="/orders"
              onClick={() => setMobileOpen(false)}
              className="ios-press rounded-[16px] border border-white/10 bg-[#101A15] px-3.5 py-2.5 text-sm font-medium text-white/90"
            >
              {t.nav.orders}
            </NavLink>
            {user?.userType === 'STAFF' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="ios-press col-span-2 rounded-[16px] bg-[#10B981] px-3.5 py-2.5 text-center text-sm font-bold text-[#050B08]"
              >
                {t.nav.admin}
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
