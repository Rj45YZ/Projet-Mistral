import { useEffect, useRef } from 'react';
import { ArrowRight, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { freeShippingThreshold } from '../../data/site';
import { useCartStore } from '../../stores/cartStore';
import { calculateTotals } from '../../utils/cart';
import { cn, formatPrice } from '../../utils/format';
import { buttonClasses } from '../ui/Button';
import { QuantitySelector } from '../ui/QuantitySelector';

export const CartDrawer = () => {
  const items = useCartStore((state) => state.items);
  const isOpen = useCartStore((state) => state.isOpen);
  const closeCart = useCartStore((state) => state.closeCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const { lines, subtotal, delivery, total } = calculateTotals(items);
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  useEffect(() => {
    if (panelRef.current) {
      if (isOpen) panelRef.current.removeAttribute('inert');
      else panelRef.current.setAttribute('inert', '');
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      previousFocus?.focus();
    };
  }, [isOpen, closeCart]);

  return (
    <div className={cn('fixed inset-0 z-50', !isOpen && 'pointer-events-none')} aria-hidden={!isOpen}>
      <div
        className={cn('absolute inset-0 bg-chocolate-black/55 backdrop-blur-sm transition-opacity duration-300', isOpen ? 'opacity-100' : 'opacity-0')}
        onClick={closeCart}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Panier"
        className={cn(
          'absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-gourmand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
          isOpen ? 'translate-x-0' : 'translate-x-full',
        )}
      >
        <div className="flex items-center justify-between border-b border-chocolate-black/10 px-6 py-5">
          <div>
            <p className="eyebrow text-chocolate-milk">Votre sélection</p>
            <h2 className="font-display text-3xl font-medium">Panier <span className="text-caramel">({count})</span></h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={closeCart}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-chocolate-black/15 transition hover:bg-chocolate-black hover:text-cream"
            aria-label="Fermer le panier"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-beige/70">
                <ShoppingBag className="h-8 w-8 text-chocolate-milk" aria-hidden="true" />
              </span>
              <h3 className="font-display text-3xl font-medium">Encore un peu de vide.</h3>
              <p className="mt-3 max-w-xs text-sm leading-6 text-chocolate-black/60">Votre panier attend son premier donut au chocolat.</p>
              <Link to="/boutique" onClick={closeCart} className={buttonClasses('primary', 'md', 'mt-7')}>
                Découvrir la boutique <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {lines.map(({ product, quantity, lineTotal }) => (
                <article key={product.id} className="border-b border-chocolate-black/10 pb-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link to={`/produit/${product.slug}`} onClick={closeCart} className="font-display text-xl font-medium hover:text-chocolate-milk">
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-chocolate-black/50">{formatPrice(product.price)} / donut</p>
                    </div>
                    <button type="button" onClick={() => removeItem(product.id)} className="p-2 text-chocolate-black/40 transition hover:text-red-700" aria-label={`Retirer ${product.name}`}>
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <QuantitySelector value={quantity} onChange={(value) => updateQuantity(product.id, value)} label={`Quantité pour ${product.name}`} />
                    <span className="text-sm font-bold">{formatPrice(lineTotal)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
        {lines.length > 0 && (
          <div className="border-t border-chocolate-black/10 bg-offwhite px-6 py-6">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-chocolate-black/60"><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>
              <div className="flex justify-between text-chocolate-black/60"><span>Livraison standard</span><span>{delivery === 0 ? 'Offerte' : formatPrice(delivery)}</span></div>
              <div className="flex justify-between border-t border-chocolate-black/10 pt-3 text-base font-bold"><span>Total démo</span><span>{formatPrice(total)}</span></div>
            </div>
            {subtotal < freeShippingThreshold && (
              <p className="mt-3 text-xs text-chocolate-milk">Plus que {formatPrice(freeShippingThreshold - subtotal)} pour la livraison standard offerte.</p>
            )}
            <Link to="/checkout" onClick={closeCart} className={buttonClasses('primary', 'lg', 'mt-5 w-full')}>
              Passer commande <ArrowRight className="h-4 w-4" />
            </Link>
            <p className="mt-3 text-center text-[10px] uppercase tracking-[0.18em] text-chocolate-black/45">Paiement fictif — aucune donnée bancaire</p>
          </div>
        )}
      </aside>
    </div>
  );
};
