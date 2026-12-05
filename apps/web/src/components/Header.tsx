import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Globe,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  ShoppingCart,
  User,
  Wrench,
  X
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useCart } from '../contexts/CartContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';
import { BrandLogo } from './BrandLogo';

export function Header() {
  const { lang, setLang, t } = useI18n();
  const { currency, setCurrency } = useCurrency();
  const { itemCount } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop');
    setMobileOpen(false);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/10 ios-glass">
      {/* Dynamic-Island-inspired top status bar */}
      <div className="border-b border-white/5 bg-[#050B08]/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-xs text-[#A7B5AC]">
          <div className="flex items-center gap-4">
            <a
              href={`tel:${settings.phone}`}
              className="ios-press inline-flex items-center gap-1.5 rounded-full border border-[#10B981]/30 bg-[#064E3B]/45 px-2.5 py-0.5 font-semibold text-[#34D399] hover:bg-[#064E3B]"
            >
              <Phone className="h-3 w-3" />
              {settings.phone}
            </a>
            <span className="hidden sm:inline">
              {lang === 'km' ? settings.taglineKm : settings.taglineEn}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {/* iOS Segmented Currency Control */}
            <div className="ios-segmented inline-flex" role="group" aria-label="Currency">
              {(['USD', 'KHR'] as const).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCurrency(c)}
                  className={`ios-press rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${
                    currency === c
                      ? 'bg-[#10B981] text-[#050B08] shadow-sm'
                      : 'text-[#A7B5AC] hover:text-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>

            {/* iOS Language Switcher Pill */}
            <button
              type="button"
              onClick={() => setLang(lang === 'km' ? 'en' : 'km')}
              className="ios-press inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#101A15]/90 px-3 py-0.5 text-[11px] font-semibold text-white hover:border-[#10B981]"
            >
              <Globe className="h-3.5 w-3.5 text-[#34D399]" />
              {lang === 'km' ? 'EN' : 'ខ្មែរ'}
            </button>
          </div>
        </div>
      </div>

      {/* Main header bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/" aria-label="VONG ELECTRONICS Home" className="ios-press">
          <BrandLogo variant="full" tone="dark" />
        </Link>

        {/* Pill Search (Desktop) */}
        <form onSubmit={handleSearch} className="hidden max-w-md flex-1 lg:flex">
          <div className="relative w-full">
            <label htmlFor="header-search-desktop" className="sr-only">
              {t.nav.searchPlaceholder}
            </label>
            <input
              id="header-search-desktop"
              name="q"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t.nav.searchPlaceholder}
              className="w-full rounded-full border border-white/12 bg-[#08100C]/90 py-2 pl-4 pr-10 text-sm text-white placeholder-[#A7B5AC] transition focus:border-[#10B981] focus:outline-none focus:ring-2 focus:ring-[#10B981]/25"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A7B5AC] hover:text-[#34D399]"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Squircle / Pill Actions */}
        <div className="flex items-center gap-2">
          <Link
            to="/repairs/book"
            className="ios-press hidden items-center gap-1.5 rounded-full border border-[#10B981]/40 bg-[#064E3B]/55 px-3.5 py-2 text-xs font-bold text-[#34D399] transition hover:bg-[#064E3B] sm:inline-flex"
          >
            <Wrench className="h-3.5 w-3.5" />
            {t.buttons.bookRepair}
          </Link>

          <Link
            to="/cart"
            className="ios-press relative inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#14221B]/90 px-3.5 py-2 text-sm font-semibold text-white hover:border-[#10B981]/50"
            aria-label={t.nav.cart}
          >
            <ShoppingCart className="h-4 w-4 text-[#34D399]" />
            <span className="hidden sm:inline">{t.nav.cart}</span>
            {itemCount > 0 && (
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#10B981] px-1 text-[11px] font-extrabold text-[#050B08]">
                {itemCount}
              </span>
            )}
          </Link>

          <Link
            to={user ? '/account' : '/login'}
            className="ios-press inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#14221B]/90 px-3.5 py-2 text-sm font-semibold text-white hover:border-[#10B981]/50"
          >
            <User className="h-4 w-4 text-[#34D399]" />
            <span className="hidden md:inline">{user ? user.fullName : t.nav.login}</span>
          </Link>

          {user?.userType === 'STAFF' && (
            <Link
              to="/admin"
              className="ios-press hidden items-center gap-1.5 rounded-full bg-[#10B981] px-3.5 py-2 text-xs font-bold text-[#050B08] hover:bg-[#34D399] sm:inline-flex"
            >
              <ShieldCheck className="h-4 w-4" />
              {t.nav.admin}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="ios-press rounded-full border border-white/12 bg-[#14221B] p-2.5 text-white lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Desktop navigation pill strip */}
      <nav className="hidden border-t border-white/5 bg-[#050B08]/35 lg:block" aria-label="Main Navigation">
        <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-4 py-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `ios-press whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/35'
                    : 'text-[#A7B5AC] hover:bg-white/5 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Mobile iOS Frosted Sheet */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#050B08]/95 px-4 py-4 backdrop-blur-2xl lg:hidden">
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
                className="w-full rounded-full border border-white/15 bg-[#101A15] py-2.5 pl-4 pr-10 text-sm text-white placeholder-[#A7B5AC]"
              />
              <button
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#34D399]"
                aria-label="Search"
              >
                <Search className="h-4 w-4" />
              </button>
            </div>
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
