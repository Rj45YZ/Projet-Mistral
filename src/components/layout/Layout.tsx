import { useEffect, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { gsap } from '../../animations/gsap';
import { CartDrawer } from '../cart/CartDrawer';
import { Footer } from './Footer';
import { Header } from './Header';

const RouteTransition = () => {
  const ref = useRef<HTMLDivElement>(null);
  const location = useLocation();

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const context = gsap.context(() => {
      gsap.fromTo(element, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' });
    }, ref);
    return () => context.revert();
  }, [location.pathname]);

  return <div ref={ref}><Outlet /></div>;
};

export const Layout = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const timeout = window.setTimeout(() => {
        document.querySelector(location.hash)?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return () => window.clearTimeout(timeout);
    }
    window.scrollTo(0, 0);
  }, [location.pathname, location.hash]);

  return (
    <div className="min-h-screen bg-cream text-chocolate-black">
      <a href="#main-content" className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-chocolate-black px-5 py-3 text-sm font-semibold text-cream transition focus:translate-y-0">
        Aller au contenu
      </a>
      <Header />
      <main id="main-content">
        <RouteTransition />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  );
};
