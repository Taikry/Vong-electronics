import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CartDrawer } from './CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';
import { MobileContactBar } from './MobileContactBar';
import { ScrollProgressBar } from './MotionPrimitives';

export function PublicLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-[#050B08] pb-20 text-white md:pb-0">
      <ScrollProgressBar />
      <Header />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0.72, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <MobileContactBar />
      <CartDrawer />
    </div>
  );
}
