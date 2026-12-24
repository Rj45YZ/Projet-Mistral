import { useState } from 'react';
import { ArrowLeft, MousePointer2, ShoppingBag, Star } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { LazyDonutCanvas as DonutCanvas } from '../components/products/LazyDonutCanvas';
import { ProductCard } from '../components/products/ProductCard';
import { Button } from '../components/ui/Button';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { Reveal } from '../components/ui/Reveal';
import { getProductBySlug, products } from '../data/products';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCartStore } from '../stores/cartStore';
import { formatPrice } from '../utils/format';
import { NotFoundPage } from './NotFoundPage';

export const ProductPage = () => {
  const { slug } = useParams();
  const product = getProductBySlug(slug);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);
  useDocumentTitle(product ? `${product.name} — RONDE NOIRE` : 'Produit introuvable — RONDE NOIRE');

  if (!product) return <NotFoundPage />;

  const related = products.filter((item) => item.category === product.category && item.id !== product.id).slice(0, 3);

  return (
    <>
      <section className="section-shell py-8 lg:py-12">
        <Link to="/boutique" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-chocolate-black/50 transition hover:text-chocolate-black">
          <ArrowLeft className="h-4 w-4" /> Retour à la boutique
        </Link>
        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative min-h-[28rem] overflow-hidden rounded-4xl bg-beige/55 lg:min-h-[42rem]">
            <DonutCanvas variant={product.variant} interactive label={`${product.name} — manipulez le modèle 3D avec la souris`} />
            <div className="pointer-events-none absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-cream/85 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] backdrop-blur">
              <MousePointer2 className="h-3.5 w-3.5" /> Glissez pour manipuler
            </div>
            {product.badge && <span className="absolute left-5 top-5 rounded-full bg-chocolate-black px-4 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-cream">{product.badge}</span>}
          </div>
          <div className="flex flex-col justify-center py-4">
            <p className="eyebrow text-chocolate-milk">{product.category} · Données fictives</p>
            <h1 className="display-title mt-4 text-5xl sm:text-6xl lg:text-7xl">{product.name}</h1>
            <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-chocolate-milk">
              <Star className="h-4 w-4 fill-caramel text-caramel" /> {product.rating.toFixed(1)} · {product.reviews} avis fictifs
            </div>
            <p className="mt-6 font-display text-4xl">{formatPrice(product.price)}</p>
            <p className="mt-6 max-w-xl text-base leading-7 text-chocolate-black/65">{product.longDescription}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <QuantitySelector value={quantity} onChange={setQuantity} label={`Quantité pour ${product.name}`} />
              <Button type="button" size="lg" onClick={() => addItem(product.id, quantity)} className="flex-1 sm:flex-none" aria-label={`Ajouter ${product.name} au panier`}>
                <ShoppingBag className="h-4 w-4" /> Ajouter au panier
              </Button>
            </div>
            <div className="mt-10 grid gap-6 border-t border-chocolate-black/10 pt-8 sm:grid-cols-2">
              <div>
                <h2 className="eyebrow mb-4 text-chocolate-milk">Ingrédients démo</h2>
                <ul className="space-y-2 text-sm text-chocolate-black/60">
                  {product.ingredients.map((ingredient) => <li key={ingredient}>· {ingredient}</li>)}
                </ul>
              </div>
              <div>
                <h2 className="eyebrow mb-4 text-chocolate-milk">Allergènes fictifs</h2>
                <div className="flex flex-wrap gap-2">
                  {product.allergens.map((allergen) => <span key={allergen} className="rounded-full bg-beige/70 px-3 py-1 text-xs font-semibold">{allergen}</span>)}
                </div>
                <p className="mt-4 text-xs leading-5 text-chocolate-black/45">Informations de démonstration uniquement. Aucun allergène réel n’est garanti.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      {related.length > 0 && (
        <section className="bg-offwhite py-20 lg:py-24">
          <div className="section-shell">
            <Reveal>
              <p className="eyebrow mb-4 text-chocolate-milk">À associer</p>
              <h2 className="display-title text-4xl sm:text-5xl">Vous aimerez aussi.</h2>
            </Reveal>
            <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => <ProductCard key={item.id} product={item} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
};
