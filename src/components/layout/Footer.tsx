import { Link } from 'react-router-dom';
import { brand } from '../../data/site';
import { Logo } from '../ui/Logo';

export const Footer = () => (
  <footer className="bg-chocolate-black text-cream">
    <div className="section-shell grid gap-12 py-16 md:grid-cols-2 lg:grid-cols-4 lg:py-20">
      <div className="space-y-5">
        <Logo light />
        <p className="max-w-xs text-sm leading-6 text-cream/60">{brand.description}</p>
        <p className="font-display text-2xl italic text-caramel">« {brand.slogan} »</p>
      </div>
      <div>
        <p className="eyebrow mb-5 text-caramel">Navigation</p>
        <div className="flex flex-col items-start gap-3 text-sm text-cream/70">
          <Link className="transition hover:text-cream" to="/">Accueil</Link>
          <Link className="transition hover:text-cream" to="/boutique">Boutique</Link>
          <Link className="transition hover:text-cream" to="/experience">Expérience 3D</Link>
          <Link className="transition hover:text-cream" to="/#savoir-faire">Savoir-faire</Link>
          <Link className="transition hover:text-cream" to="/contact">Contact</Link>
        </div>
      </div>
      <div>
        <p className="eyebrow mb-5 text-caramel">Contact démo</p>
        <div className="flex flex-col items-start gap-3 text-sm text-cream/70">
          <a className="transition hover:text-cream" href={`mailto:${brand.email}`}>{brand.email}</a>
          <span>Instagram · @rondenoire.demo</span>
          <span>TikTok · @rondenoire.demo</span>
          <span>Paris, France — fictif</span>
        </div>
      </div>
      <div>
        <p className="eyebrow mb-5 text-caramel">Informations</p>
        <div className="flex flex-col items-start gap-3 text-sm text-cream/70">
          <Link className="transition hover:text-cream" to="/mentions-legales">Mentions légales</Link>
          <Link className="transition hover:text-cream" to="/cgu">Conditions générales</Link>
          <span>Commandes et emails simulés</span>
        </div>
      </div>
    </div>
    <div className="border-t border-cream/10">
      <div className="section-shell flex flex-col gap-2 py-6 text-xs text-cream/45 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} RONDE NOIRE — Projet de démonstration.</span>
        <span>Aucun paiement réel n’est collecté.</span>
      </div>
    </div>
  </footer>
);
