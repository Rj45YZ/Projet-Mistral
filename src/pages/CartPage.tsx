import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { QuantitySelector } from '../components/ui/QuantitySelector';
import { buttonClasses } from '../components/ui/Button';
import { freeShippingThreshold } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { useCartStore } from '../stores/cartStore';
import { calculateTotals } from '../utils/cart';
import { formatPrice } from '../utils/format';

export const CartPage = () => {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const { lines, subtotal, delivery, total } = calculateTotals(items);
  useDocumentTitle('Panier — RONDE NOIRE');

  if (lines.length === 0) {
    return (
      <section className="section-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <span className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-beige/70"><ShoppingBag className="h-9 w-9 text-chocolate-milk" /></span>
        <p className="eyebrow text-chocolate-milk">Panier vide</p>
        <h1 className="display-title mt-4 text-5xl sm:text-6xl">Encore un peu de vide.</h1>
        <p className="mt-5 max-w-md text-sm leading-6 text-chocolate-black/60">Votre prochain donut au chocolat n’est pas encore dans le panier.</p>
        <Link to="/boutique" className={buttonClasses('primary', 'lg', 'mt-8')}>Découvrir la boutique <ArrowRight className="h-4 w-4" /></Link>
      </section>
    );
  }

  return (
    <section className="section-shell py-14 lg:py-20">
      <p className="eyebrow text-chocolate-milk">Votre sélection démo</p>
      <h1 className="display-title mt-4 text-5xl sm:text-6xl">Le panier.</h1>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {lines.map(({ product, quantity, lineTotal }) => (
            <article key={product.id} className="grid gap-5 rounded-4xl bg-offwhite p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
              <div>
                <Link to={`/produit/${product.slug}`} className="font-display text-3xl font-medium hover:text-chocolate-milk">{product.name}</Link>
                <p className="mt-2 text-sm text-chocolate-black/50">{formatPrice(product.price)} / donut</p>
                <button type="button" onClick={() => removeItem(product.id)} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-chocolate-black/45 transition hover:text-red-700">
                  <Trash2 className="h-4 w-4" /> Retirer
                </button>
              </div>
              <div className="flex items-center justify-between gap-6 sm:flex-col sm:items-end">
                <QuantitySelector value={quantity} onChange={(value) => updateQuantity(product.id, value)} label={`Quantité pour ${product.name}`} />
                <span className="font-display text-2xl">{formatPrice(lineTotal)}</span>
              </div>
            </article>
          ))}
        </div>
        <aside className="h-fit rounded-4xl bg-chocolate-black p-7 text-cream lg:sticky lg:top-40">
          <h2 className="font-display text-3xl font-medium">Récapitulatif</h2>
          <div className="mt-7 space-y-3 text-sm text-cream/65">
            <div className="flex justify-between"><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Livraison standard</span><span>{delivery === 0 ? 'Offerte' : formatPrice(delivery)}</span></div>
            <div className="flex justify-between border-t border-cream/15 pt-4 text-lg font-bold text-cream"><span>Total démo</span><span>{formatPrice(total)}</span></div>
          </div>
          {subtotal < freeShippingThreshold && <p className="mt-4 text-xs leading-5 text-caramel">Plus que {formatPrice(freeShippingThreshold - subtotal)} pour la livraison standard offerte.</p>}
          <Link to="/checkout" className={buttonClasses('light', 'lg', 'mt-7 w-full')}>Passer commande <ArrowRight className="h-4 w-4" /></Link>
          <p className="mt-4 text-center text-[10px] uppercase tracking-[0.18em] text-cream/40">Paiement fictif · aucune carte bancaire</p>
        </aside>
      </div>
    </section>
  );
};
