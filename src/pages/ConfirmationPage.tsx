import { Check, Mail, PackageCheck } from 'lucide-react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { buttonClasses } from '../components/ui/Button';
import { deliveryOptions } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { getOrderById } from '../services/demoService';
import { formatPrice } from '../utils/format';

interface ConfirmationState {
  emailMode?: 'simulation' | 'webhook';
  emailError?: boolean;
}

export const ConfirmationPage = () => {
  const { orderId } = useParams();
  const location = useLocation();
  const state = location.state as ConfirmationState | null;
  const order = orderId ? getOrderById(orderId) : undefined;
  useDocumentTitle(order ? `Commande ${order.id} — RONDE NOIRE` : 'Commande introuvable — RONDE NOIRE');

  if (!order) {
    return (
      <section className="section-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <PackageCheck className="h-10 w-10 text-chocolate-milk" />
        <h1 className="display-title mt-6 text-5xl">Commande introuvable.</h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-chocolate-black/60">Cette commande de démonstration n’existe pas dans le stockage local de ce navigateur.</p>
        <Link to="/boutique" className={buttonClasses('primary', 'lg', 'mt-8')}>Retour à la boutique</Link>
      </section>
    );
  }

  const delivery = deliveryOptions.find((option) => option.id === order.customer.deliveryMode);

  return (
    <section className="section-shell py-14 lg:py-20">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-chocolate-black text-cream"><Check className="h-8 w-8" /></span>
          <p className="eyebrow mt-8 text-chocolate-milk">Commande de démonstration confirmée</p>
          <h1 className="display-title mt-4 text-5xl sm:text-6xl">Merci, {order.customer.firstName}.</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-6 text-chocolate-black/60">Votre commande fictive <strong className="text-chocolate-black">{order.id}</strong> a été enregistrée localement. Aucun paiement réel n’a été effectué.</p>
        </div>
        <div className="mt-8 rounded-2xl border border-caramel/40 bg-caramel/10 p-5 text-sm leading-6">
          {state?.emailError ? (
            <p className="font-semibold text-red-700">Commande enregistrée, mais la notification email n’a pas pu être envoyée.</p>
          ) : state?.emailMode === 'webhook' ? (
            <p className="flex items-start gap-3"><Mail className="mt-1 h-4 w-4 shrink-0" /> Le webhook email a été contacté. La délivrabilité dépend de votre backend.</p>
          ) : (
            <p className="flex items-start gap-3"><Mail className="mt-1 h-4 w-4 shrink-0" /> Mode simulation : les emails client et administrateur sont enregistrés localement. Aucun email réel n’a été envoyé.</p>
          )}
        </div>
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-4xl bg-offwhite p-7">
            <h2 className="font-display text-2xl font-medium">Récapitulatif</h2>
            <div className="mt-5 space-y-3 text-sm">
              {order.items.map((item) => (
                <div key={item.productId} className="flex justify-between gap-4"><span className="text-chocolate-black/60">{item.quantity} × {item.name}</span><span className="font-semibold">{formatPrice(item.price * item.quantity)}</span></div>
              ))}
              <div className="flex justify-between border-t border-chocolate-black/10 pt-3 text-chocolate-black/60"><span>Sous-total</span><span>{formatPrice(order.subtotal)}</span></div>
              <div className="flex justify-between text-chocolate-black/60"><span>Livraison · {delivery?.label}</span><span>{order.delivery === 0 ? 'Offerte' : formatPrice(order.delivery)}</span></div>
              <div className="flex justify-between border-t border-chocolate-black/10 pt-3 text-base font-bold"><span>Total démo</span><span>{formatPrice(order.total)}</span></div>
            </div>
          </div>
          <div className="rounded-4xl bg-offwhite p-7">
            <h2 className="font-display text-2xl font-medium">Livraison démo</h2>
            <address className="mt-5 text-sm not-italic leading-7 text-chocolate-black/60">
              {order.customer.firstName} {order.customer.lastName}<br />
              {order.customer.address}<br />
              {order.customer.postalCode} {order.customer.city}<br />
              {order.customer.email}<br />
              {order.customer.phone}
            </address>
            <p className="mt-5 text-xs text-chocolate-black/45">Commande créée le {new Date(order.createdAt).toLocaleString('fr-FR')}.</p>
          </div>
        </div>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Link to="/boutique" className={buttonClasses('primary', 'lg')}>Continuer mes achats</Link>
          <Link to="/contact" className={buttonClasses('secondary', 'lg')}>Contacter la démo</Link>
        </div>
      </div>
    </section>
  );
};
