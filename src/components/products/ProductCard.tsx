import { Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCartStore } from '../../stores/cartStore';
import type { Product } from '../../types';
import { formatPrice } from '../../utils/format';
import { Button } from '../ui/Button';
import { LazyDonutCanvas as DonutCanvas } from './LazyDonutCanvas';

interface ProductCardProps {
  product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
  const addItem = useCartStore((state) => state.addItem);

  return (
    <article className="group flex h-full flex-col">
      <Link to={`/produit/${product.slug}`} className="relative block aspect-square overflow-hidden rounded-4xl bg-beige/55">
        <DonutCanvas
          variant={product.variant}
          className="transition duration-700 ease-out group-hover:scale-110"
          label={`${product.name} — modèle 3D de démonstration`}
        />
        {product.badge && (
          <span className="absolute left-4 top-4 rounded-full bg-cream/90 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-chocolate-black backdrop-blur">
            {product.badge}
          </span>
        )}
        <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-chocolate-black text-lg font-light text-cream opacity-0 transition duration-300 group-hover:opacity-100" aria-hidden="true">
          ↗
        </span>
      </Link>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link to={`/produit/${product.slug}`} className="font-display text-2xl font-medium tracking-[-0.02em] transition hover:text-chocolate-milk">
              {product.name}
            </Link>
            <p className="mt-1 text-sm leading-5 text-chocolate-black/55">{product.tagline}</p>
          </div>
          <span className="shrink-0 text-sm font-bold">{formatPrice(product.price)}</span>
        </div>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-chocolate-milk">
            <Star className="h-3.5 w-3.5 fill-caramel text-caramel" aria-hidden="true" />
            {product.rating.toFixed(1)} <span className="font-normal text-chocolate-black/40">({product.reviews})</span>
          </span>
          <Button type="button" size="sm" variant="secondary" onClick={() => addItem(product.id)} aria-label={`Ajouter ${product.name} au panier`}>
            Ajouter au panier
          </Button>
        </div>
      </div>
    </article>
  );
};
