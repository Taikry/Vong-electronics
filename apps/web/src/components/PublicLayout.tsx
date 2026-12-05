import { Outlet } from 'react-router-dom';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileContactBar } from './MobileContactBar';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#050B08] pb-20 text-white md:pb-0">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileContactBar />
      <CartDrawer />
    </div>
  );
}
