import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileContactBar } from './MobileContactBar';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#050B08] text-white">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <MobileContactBar />
    </div>
  );
}
