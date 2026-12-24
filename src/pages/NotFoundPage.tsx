import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export const NotFoundPage = () => {
  useDocumentTitle('Page introuvable — RONDE NOIRE');
  return (
    <section className="section-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-[clamp(7rem,20vw,14rem)] leading-none text-caramel">404</p>
      <h1 className="display-title mt-2 text-4xl sm:text-5xl">Ce donut a disparu.</h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-chocolate-black/60">La page demandée n’existe pas ou a été déplacée.</p>
      <Link to="/" className={buttonClasses('primary', 'lg', 'mt-8')}><ArrowLeft className="h-4 w-4" /> Retour à l’accueil</Link>
    </section>
  );
};
