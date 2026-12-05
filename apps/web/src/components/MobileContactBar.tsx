import { NavLink } from 'react-router-dom';
import { Home, MessageCircle, ShoppingBag, ShoppingCart, Wrench } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useSettings } from '../contexts/SettingsContext';
import { useI18n } from '../i18n';

export function MobileContactBar() {
  const { settings } = useSettings();
  const { itemCount } = useCart();
  const { lang, t } = useI18n();

  return (
    <nav
      aria-label="Mobile Quick Dock"
      className="no-print fixed bottom-3 left-3 right-3 z-30 mx-auto max-w-md rounded-[28px] ios-dock px-2 py-1.5 md:hidden"
    >
      <div className="grid grid-cols-5 gap-1 text-[10px] font-semibold">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `ios-press flex flex-col items-center justify-center rounded-[20px] py-1.5 ${
              isActive ? 'bg-[#10B981]/20 text-[#34D399]' : 'text-[#A7B5AC]'
            }`
          }
        >
          <Home className="h-4 w-4" />
          <span className="mt-0.5 truncate">{t.nav.home}</span>
        </NavLink>

        <NavLink
          to="/shop"
          className={({ isActive }) =>
            `ios-press flex flex-col items-center justify-center rounded-[20px] py-1.5 ${
              isActive ? 'bg-[#10B981]/20 text-[#34D399]' : 'text-[#A7B5AC]'
            }`
          }
        >
          <ShoppingBag className="h-4 w-4" />
          <span className="mt-0.5 truncate">{t.nav.products}</span>
        </NavLink>

        <NavLink
          to="/repairs/book"
          className={({ isActive }) =>
            `ios-press flex flex-col items-center justify-center rounded-[20px] py-1.5 ${
              isActive ? 'bg-[#10B981] text-[#050B08]' : 'bg-[#064E3B]/80 text-[#34D399]'
            }`
          }
        >
          <Wrench className="h-4 w-4" />
          <span className="mt-0.5 truncate">{lang === 'km' ? 'កក់ជួសជុល' : 'Repair'}</span>
        </NavLink>

        <NavLink
          to="/cart"
          className={({ isActive }) =>
            `ios-press relative flex flex-col items-center justify-center rounded-[20px] py-1.5 ${
              isActive ? 'bg-[#10B981]/20 text-[#34D399]' : 'text-[#A7B5AC]'
            }`
          }
        >
          <ShoppingCart className="h-4 w-4" />
          {itemCount > 0 && (
            <span className="absolute right-2.5 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#10B981] px-1 text-[9px] font-extrabold text-[#050B08]">
              {itemCount}
            </span>
          )}
          <span className="mt-0.5 truncate">{t.nav.cart}</span>
        </NavLink>

        <a
          href={settings.telegramUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ios-press flex flex-col items-center justify-center rounded-[20px] py-1.5 text-[#34D399]"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="mt-0.5 truncate">Telegram</span>
        </a>
      </div>
    </nav>
  );
}
