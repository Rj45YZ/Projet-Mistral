import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { Reveal } from '../components/ui/Reveal';
import { products } from '../data/products';
import { collections } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { cn } from '../utils/format';

const categories = ['Tous', ...collections.map((collection) => collection.name)];

type SortMode = 'popular' | 'price-asc' | 'price-desc' | 'rating';

export const ShopPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortMode>('popular');
  const category = searchParams.get('categorie') ?? 'Tous';
  useDocumentTitle('Boutique — RONDE NOIRE', 'Tous les donuts au chocolat RONDE NOIRE, en données de démonstration.');

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return products
      .filter((product) => category === 'Tous' || product.category === category)
      .filter((product) =>
        !normalizedQuery ||
        `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(normalizedQuery),
      )
      .sort((a, b) => {
        if (sort === 'price-asc') return a.price - b.price;
        if (sort === 'price-desc') return b.price - a.price;
        if (sort === 'rating') return b.rating - a.rating;
        return b.reviews - a.reviews;
      });
  }, [category, query, sort]);

  const updateCategory = (value: string) => {
    const next = new URLSearchParams(searchParams);
    if (value === 'Tous') next.delete('categorie');
    else next.set('categorie', value);
    setSearchParams(next);
  };

  return (
    <>
      <section className="bg-chocolate-black py-20 text-cream lg:py-28">
        <div className="section-shell">
          <p className="eyebrow mb-5 text-caramel">La boutique démo</p>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <h1 className="display-title text-6xl sm:text-7xl lg:text-8xl">Tous nos<br /><span className="italic text-caramel">donuts.</span></h1>
            <p className="max-w-md text-sm leading-6 text-cream/60">Huit créations fictives, huit expériences 3D. Filtrez, triez, trouvez votre prochaine obsession.</p>
          </div>
        </div>
      </section>
      <section className="section-shell py-12 lg:py-16">
        <div className="flex flex-col gap-6 border-b border-chocolate-black/10 pb-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2" aria-label="Filtrer par catégorie">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => updateCategory(item)}
                className={cn(
                  'rounded-full px-4 py-2 text-xs font-bold transition',
                  category === item ? 'bg-chocolate-black text-cream' : 'border border-chocolate-black/15 hover:bg-beige/60',
                )}
                aria-pressed={category === item}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <label className="relative block">
              <span className="sr-only">Rechercher un donut</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-chocolate-black/40" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher…"
                className="field w-full pl-11 sm:w-56"
              />
            </label>
            <label className="relative block">
              <span className="sr-only">Trier les produits</span>
              <SlidersHorizontal className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-chocolate-black/40" />
              <select value={sort} onChange={(event) => setSort(event.target.value as SortMode)} className="field w-full appearance-none pl-11 pr-8 sm:w-56">
                <option value="popular">Popularité</option>
                <option value="price-asc">Prix croissant</option>
                <option value="price-desc">Prix décroissant</option>
                <option value="rating">Meilleures notes</option>
              </select>
            </label>
          </div>
        </div>
        <p className="py-6 text-xs font-semibold uppercase tracking-[0.18em] text-chocolate-black/45" aria-live="polite">
          {filteredProducts.length} création{filteredProducts.length > 1 ? 's' : ''} · données fictives
        </p>
        {filteredProducts.length > 0 ? (
          <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-4xl bg-offwhite px-6 py-20 text-center">
            <h2 className="font-display text-4xl font-medium">Aucun donut ne correspond.</h2>
            <p className="mt-3 text-sm text-chocolate-black/60">Essayez une autre recherche ou une autre catégorie.</p>
            <button type="button" onClick={() => { setQuery(''); updateCategory('Tous'); }} className="mt-6 rounded-full bg-chocolate-black px-6 py-3 text-sm font-semibold text-cream">
              Réinitialiser les filtres
            </button>
          </div>
        )}
      </section>
      <Reveal className="section-shell pb-24">
        <div className="rounded-4xl bg-beige/55 p-8 text-center sm:p-12">
          <p className="font-display text-3xl italic">Besoin d’aide pour choisir ?</p>
          <Link to="/contact" className="mt-4 inline-block text-sm font-bold underline decoration-caramel decoration-2 underline-offset-8">Écrivez-nous en démo</Link>
        </div>
      </Reveal>
    </>
  );
};
