import { useEffect, useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useCartStore } from '../../stores/cartStore';
import { cn } from '../../utils/format';
import { Logo } from '../ui/Logo';

const navClass = ({ isActive }: { isActive: boolean }) =>
  cn('text-sm font-semibold transition hover:text-chocolate-milk', isActive ? 'text-chocolate-milk' : 'text-chocolate-black/70');

export const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const items = useCartStore((state) => state.items);
  const openCart = useCartStore((state) => state.openCart);
  const count = items.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => setMenuOpen(false), [location.pathname, location.hash]);

  return (
    <header className="sticky top-0 z-40 border-b border-chocolate-black/10 bg-cream/90 backdrop-blur-xl">
      <div className="bg-chocolate-black px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.22em] text-cream">
        Édition démo · Paiement simulé · Données fictives
      </div>
      <div className="section-shell flex h-20 items-center justify-between">
        <Link to="/" aria-label="RONDE NOIRE — Accueil">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigation principale">
          <NavLink to="/" className={navClass} end>
            Accueil
          </NavLink>
          <NavLink to="/boutique" className={navClass}>
            Boutique
          </NavLink>
          <NavLink to="/experience" className={navClass}>
            Expérience 3D
          </NavLink>
          <Link to="/#savoir-faire" className="text-sm font-semibold text-chocolate-black/70 transition hover:text-chocolate-milk">
            Savoir-faire
          </Link>
          <NavLink to="/contact" className={navClass}>
            Contact
          </NavLink>
        </nav>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCart}
            className="relative flex h-11 items-center gap-2 rounded-full border border-chocolate-black/15 px-4 text-sm font-semibold transition hover:bg-chocolate-black hover:text-cream"
            aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Panier</span>
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-caramel px-1 text-[10px] font-bold text-chocolate-black">
              {count}
            </span>
          </button>
          <button
            type="button"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-chocolate-black/15 lg:hidden"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      <div
        id="mobile-navigation"
        className={cn(
          'absolute left-0 right-0 top-full origin-top border-b border-chocolate-black/10 bg-cream px-5 py-6 shadow-soft transition duration-300 lg:hidden',
          menuOpen ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-3 opacity-0',
        )}
      >
        <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
          {[
            { to: '/', label: 'Accueil' },
            { to: '/boutique', label: 'Boutique' },
            { to: '/experience', label: 'Expérience 3D' },
            { to: '/#savoir-faire', label: 'Savoir-faire' },
            { to: '/contact', label: 'Contact' },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="rounded-2xl px-4 py-3 font-display text-2xl transition hover:bg-beige/60"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
};
