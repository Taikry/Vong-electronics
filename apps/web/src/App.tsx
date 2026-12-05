import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { RequireStaff } from './components/ProtectedRoute';
import { PublicLayout } from './components/PublicLayout';
import { LoadingSkeleton } from './components/States';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { SettingsProvider } from './contexts/SettingsContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { ToastProvider } from './contexts/ToastContext';
import { I18nProvider } from './i18n';

// Public Pages (code-split where heavy, crisp direct loads for core entry)
import { HomePage } from './pages/HomePage';
import { ShopPage } from './pages/ShopPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { RepairServicesPage } from './pages/RepairServicesPage';
import { RepairBookingPage } from './pages/RepairBookingPage';
import { RepairTrackingPage } from './pages/RepairTrackingPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { AccountPage } from './pages/AccountPage';
import { OrderHistoryPage } from './pages/OrderHistoryPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import { TermsPage } from './pages/TermsPage';

// Lazy-loaded Admin System for optimal public bundle Core Web Vitals
const AdminLayout = lazy(() =>
  import('./pages/admin/AdminLayout').then((m) => ({ default: m.AdminLayout }))
);
const AdminLoginPage = lazy(() =>
  import('./pages/admin/AdminLoginPage').then((m) => ({ default: m.AdminLoginPage }))
);
const AdminDashboardPage = lazy(() =>
  import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage }))
);
const AdminProductsPage = lazy(() =>
  import('./pages/admin/AdminProductsPage').then((m) => ({ default: m.AdminProductsPage }))
);
const AdminInventoryPage = lazy(() =>
  import('./pages/admin/AdminInventoryPage').then((m) => ({ default: m.AdminInventoryPage }))
);
const AdminOrdersPage = lazy(() =>
  import('./pages/admin/AdminOrdersPage').then((m) => ({ default: m.AdminOrdersPage }))
);
const AdminRepairsPage = lazy(() =>
  import('./pages/admin/AdminRepairsPage').then((m) => ({ default: m.AdminRepairsPage }))
);
const AdminCustomersPage = lazy(() =>
  import('./pages/admin/AdminCustomersPage').then((m) => ({ default: m.AdminCustomersPage }))
);
const AdminStaffPage = lazy(() =>
  import('./pages/admin/AdminStaffPage').then((m) => ({ default: m.AdminStaffPage }))
);
const AdminReportsPage = lazy(() =>
  import('./pages/admin/AdminReportsPage').then((m) => ({ default: m.AdminReportsPage }))
);
const AdminSettingsPage = lazy(() =>
  import('./pages/admin/AdminSettingsPage').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('./pages/admin/AdminAuditLogsPage').then((m) => ({ default: m.AdminAuditLogsPage }))
);

function RouteFallback() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <LoadingSkeleton rows={5} />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <SettingsProvider>
          <I18nProvider>
            <CurrencyProvider>
              <ToastProvider>
                <AuthProvider>
                  <CartProvider>
                    <Suspense fallback={<RouteFallback />}>
                    <Routes>
                      {/* 19 Public Pages + Auth Routes */}
                      <Route element={<PublicLayout />}>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/shop" element={<ShopPage canonicalPath="/shop" />} />
                        <Route
                          path="/electric-bicycles"
                          element={
                            <ShopPage
                              defaultCategorySlug="electric-bicycles"
                              pageTitleKm="កង់អាគុយ"
                              pageTitleEn="Electric Bicycles"
                              canonicalPath="/electric-bicycles"
                            />
                          }
                        />
                        <Route
                          path="/batteries"
                          element={
                            <ShopPage
                              defaultCategorySlug="batteries"
                              pageTitleKm="អាគុយ"
                              pageTitleEn="Batteries"
                              canonicalPath="/batteries"
                            />
                          }
                        />
                        <Route
                          path="/spare-parts"
                          element={
                            <ShopPage
                              defaultCategorySlug="spare-parts"
                              pageTitleKm="គ្រឿងបន្លាស់"
                              pageTitleEn="Spare Parts"
                              canonicalPath="/spare-parts"
                            />
                          }
                        />
                        <Route
                          path="/accessories"
                          element={
                            <ShopPage
                              defaultCategorySlug="accessories"
                              pageTitleKm="គ្រឿងលម្អ និងសម្ភារៈបន្ថែម"
                              pageTitleEn="Accessories"
                              canonicalPath="/accessories"
                            />
                          }
                        />
                        <Route path="/products/:slug" element={<ProductDetailPage />} />
                        <Route path="/repairs" element={<RepairServicesPage />} />
                        <Route path="/repairs/book" element={<RepairBookingPage />} />
                        <Route path="/repairs/track" element={<RepairTrackingPage />} />
                        <Route path="/cart" element={<CartPage />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/login" element={<AccountPage initialMode="login" />} />
                        <Route path="/register" element={<AccountPage initialMode="register" />} />
                        <Route path="/forgot-password" element={<AccountPage initialMode="forgot" />} />
                        <Route path="/reset-password" element={<AccountPage initialMode="reset" />} />
                        <Route path="/orders" element={<OrderHistoryPage />} />
                        <Route path="/about" element={<AboutPage />} />
                        <Route path="/contact" element={<ContactPage />} />
                        <Route path="/faq" element={<FaqPage />} />
                        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                        <Route path="/terms" element={<TermsPage />} />
                      </Route>

                      {/* Private Admin Management System */}
                      <Route path="/admin/login" element={<AdminLoginPage />} />
                      <Route
                        path="/admin"
                        element={
                          <RequireStaff permission="dashboard:view">
                            <AdminLayout />
                          </RequireStaff>
                        }
                      >
                        <Route index element={<AdminDashboardPage />} />
                        <Route
                          path="products"
                          element={
                            <RequireStaff permission="products:read">
                              <AdminProductsPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="inventory"
                          element={
                            <RequireStaff permission="inventory:read">
                              <AdminInventoryPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="orders"
                          element={
                            <RequireStaff permission="orders:read">
                              <AdminOrdersPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="repairs"
                          element={
                            <RequireStaff permission="repairs:read">
                              <AdminRepairsPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="customers"
                          element={
                            <RequireStaff permission="customers:read">
                              <AdminCustomersPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="staff"
                          element={
                            <RequireStaff permission="staff:manage">
                              <AdminStaffPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="reports"
                          element={
                            <RequireStaff permission="reports:view">
                              <AdminReportsPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="settings"
                          element={
                            <RequireStaff permission="settings:manage">
                              <AdminSettingsPage />
                            </RequireStaff>
                          }
                        />
                        <Route
                          path="audit-logs"
                          element={
                            <RequireStaff permission="audit:view">
                              <AdminAuditLogsPage />
                            </RequireStaff>
                          }
                        />
                      </Route>
                    </Routes>
                  </Suspense>
                  </CartProvider>
                </AuthProvider>
              </ToastProvider>
            </CurrencyProvider>
          </I18nProvider>
        </SettingsProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
