import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Boxes,
  ClipboardList,
  FileSearch,
  Globe,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingBag,
  Users,
  UserCog,
  Wrench,
  X
} from 'lucide-react';
import type { PermissionCode } from '@vong/shared';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../contexts/AuthContext';
import { useI18n } from '../../i18n';
import { apiRequest } from '../../lib/api';

interface AdminNavItem {
  to: string;
  labelKm: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  permission: PermissionCode;
  end?: boolean;
}

const ADMIN_NAV: AdminNavItem[] = [
  { to: '/admin', labelKm: 'ផ្ទាំងគ្រប់គ្រង', labelEn: 'Dashboard', icon: LayoutDashboard, permission: 'dashboard:view', end: true },
  { to: '/admin/products', labelKm: 'ផលិតផល', labelEn: 'Products', icon: Package, permission: 'products:read' },
  { to: '/admin/inventory', labelKm: 'ស្តុកទំនិញ', labelEn: 'Inventory', icon: Boxes, permission: 'inventory:read' },
  { to: '/admin/orders', labelKm: 'ការបញ្ជាទិញ', labelEn: 'Orders', icon: ShoppingBag, permission: 'orders:read' },
  { to: '/admin/repairs', labelKm: 'ការជួសជុល', labelEn: 'Repairs', icon: Wrench, permission: 'repairs:read' },
  { to: '/admin/customers', labelKm: 'អតិថិជន', labelEn: 'Customers', icon: Users, permission: 'customers:read' },
  { to: '/admin/staff', labelKm: 'បុគ្គលិក & សិទ្ធិ', labelEn: 'Staff & RBAC', icon: UserCog, permission: 'staff:manage' },
  { to: '/admin/reports', labelKm: 'របាយការណ៍', labelEn: 'Reports', icon: BarChart3, permission: 'reports:view' },
  { to: '/admin/settings', labelKm: 'ការកំណត់ហាង', labelEn: 'Settings', icon: Settings, permission: 'settings:manage' },
  { to: '/admin/audit-logs', labelKm: 'កំណត់ត្រាសកម្មភាព', labelEn: 'Audit Logs', icon: FileSearch, permission: 'audit:view' }
];

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export function AdminLayout() {
  const { user, logout, hasPermission } = useAuth();
  const { lang, setLang } = useI18n();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  useEffect(() => {
    apiRequest<NotificationItem[]>('/notifications')
      .then(setNotifications)
      .catch(() => undefined);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id: string) => {
    await apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }).catch(() => undefined);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const allowedNav = ADMIN_NAV.filter((item) => hasPermission(item.permission));

  return (
    <div className="flex min-h-screen bg-[#050B08] text-white">
      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 border-r border-[#10B981]/20 bg-[#101A15] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link to="/admin">
            <BrandLogo variant="full" tone="dark" />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="text-[#A7B5AC] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1 p-3">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#064E3B] text-[#34D399]'
                      : 'text-[#A7B5AC] hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{lang === 'km' ? item.labelKm : item.labelEn}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-white/10 p-4 text-xs">
          <p className="font-bold text-white">{user?.fullName}</p>
          <p className="mt-0.5 text-[#34D399]">{user?.roles.join(', ')}</p>
          <div className="mt-3 flex gap-2">
            <Link
              to="/"
              className="flex-1 rounded-lg border border-white/15 py-1.5 text-center text-[#A7B5AC] hover:text-white"
            >
              {lang === 'km' ? 'មើលគេហទំព័រ' : 'Storefront'}
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-red-500/30 bg-red-950/30 px-3 py-1.5 text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-[#050B08]/90 px-4 py-3 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-white/15 p-2 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#34D399]">
              <ClipboardList className="h-4 w-4" />
              VONG ADMIN SYSTEM
            </span>
          </div>

          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setLang(lang === 'km' ? 'en' : 'km')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-[#101A15] px-2.5 py-1.5 text-xs font-semibold"
            >
              <Globe className="h-3.5 w-3.5 text-[#10B981]" />
              {lang === 'km' ? 'EN' : 'ខ្មែរ'}
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen((p) => !p)}
              className="relative rounded-lg border border-white/15 bg-[#101A15] p-2 text-white"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-extrabold text-[#050B08]">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-12 z-50 w-80 rounded-2xl border border-[#10B981]/30 bg-[#14221B] p-4 shadow-2xl">
                <p className="text-xs font-bold uppercase text-[#34D399]">
                  {lang === 'km' ? 'ការជូនដំណឹង' : 'Notifications'}
                </p>
                <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <p className="text-xs text-[#A7B5AC]">No notifications</p>
                  ) : (
                    notifications.slice(0, 12).map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => void markRead(n.id)}
                        className={`block w-full rounded-xl p-2.5 text-left text-xs ${
                          n.isRead ? 'bg-[#050B08]/50 text-[#A7B5AC]' : 'bg-[#064E3B]/60 text-white'
                        }`}
                      >
                        <p className="font-bold">{n.title}</p>
                        <p className="mt-0.5 line-clamp-2 opacity-90">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
