import { useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowLeft, CreditCard, LockKeyhole, ShoppingBag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Field } from '../components/forms/Field';
import { Button, buttonClasses } from '../components/ui/Button';
import { deliveryOptions } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { createDemoId, saveOrder } from '../services/demoService';
import { sendOrderEmails } from '../services/emailService';
import { useCartStore } from '../stores/cartStore';
import type { CustomerDetails, Order } from '../types';
import { calculateTotals } from '../utils/cart';
import { cn, formatPrice } from '../utils/format';
import { validateCheckout } from '../utils/validation';
import type { CheckoutErrors } from '../utils/validation';

const initialForm: CustomerDetails = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  postalCode: '',
  city: '',
  additionalInfo: '',
  deliveryMode: 'standard',
};

export const CheckoutPage = () => {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [form, setForm] = useState<CustomerDetails>(initialForm);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { lines, subtotal, delivery, total } = calculateTotals(items, form.deliveryMode);
  useDocumentTitle('Commande — RONDE NOIRE');

  const updateField = <K extends keyof CustomerDetails,>(key: K, value: CustomerDetails[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError('');
    const validationErrors = validateCheckout(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      window.requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    if (lines.length === 0) {
      setFormError('Votre panier est vide.');
      return;
    }
    setSubmitting(true);
    const order: Order = {
      id: createDemoId('RN'),
      items: lines.map(({ product, quantity }) => ({ productId: product.id, name: product.name, price: product.price, quantity, variant: product.variant })),
      customer: form,
      subtotal,
      delivery,
      total,
      createdAt: new Date().toISOString(),
      status: 'demo',
    };
    try {
      saveOrder(order);
      let emailState: { emailMode?: 'simulation' | 'webhook'; emailError?: boolean } = {};
      try {
        const result = await sendOrderEmails(order);
        emailState = { emailMode: result.mode };
      } catch {
        emailState = { emailError: true };
      }
      clearCart();
      navigate(`/confirmation/${order.id}`, { state: emailState, replace: true });
    } catch {
      setFormError('La commande locale n’a pas pu être enregistrée. Vérifiez le stockage du navigateur.');
      setSubmitting(false);
    }
  };

  if (lines.length === 0 && !submitting) {
    return (
      <section className="section-shell flex min-h-[65vh] flex-col items-center justify-center py-20 text-center">
        <ShoppingBag className="h-10 w-10 text-chocolate-milk" />
        <h1 className="display-title mt-6 text-5xl">Votre panier est vide.</h1>
        <p className="mt-4 text-sm text-chocolate-black/60">Ajoutez un donut avant de passer commande.</p>
        <Link to="/boutique" className={buttonClasses('primary', 'lg', 'mt-8')}>Retour à la boutique</Link>
      </section>
    );
  }

  return (
    <section className="section-shell py-12 lg:py-20">
      <Link to="/panier" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-chocolate-black/50"><ArrowLeft className="h-4 w-4" /> Retour au panier</Link>
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="eyebrow text-chocolate-milk">Checkout de démonstration</p>
          <h1 className="display-title mt-4 text-5xl sm:text-6xl">Finaliser la commande.</h1>
        </div>
        <p className="max-w-sm text-xs leading-5 text-chocolate-black/50">Aucune donnée bancaire n’est demandée. La commande et les emails sont simulés sauf webhook configuré.</p>
      </div>
      <form onSubmit={handleSubmit} className="mt-12 grid gap-12 lg:grid-cols-[1fr_380px]" noValidate>
        <div className="space-y-10">
          <div className="rounded-4xl bg-offwhite p-6 sm:p-8">
            <h2 className="font-display text-3xl font-medium">Coordonnées</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Field label="Prénom" name="firstName" autoComplete="given-name" value={form.firstName} onChange={(event) => updateField('firstName', event.target.value)} error={errors.firstName} required />
              <Field label="Nom" name="lastName" autoComplete="family-name" value={form.lastName} onChange={(event) => updateField('lastName', event.target.value)} error={errors.lastName} required />
              <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} error={errors.email} required />
              <Field label="Téléphone" name="phone" type="tel" autoComplete="tel" placeholder="0612345678" value={form.phone} onChange={(event) => updateField('phone', event.target.value)} error={errors.phone} required />
            </div>
          </div>
          <div className="rounded-4xl bg-offwhite p-6 sm:p-8">
            <h2 className="font-display text-3xl font-medium">Livraison</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2"><Field label="Adresse" name="address" autoComplete="street-address" value={form.address} onChange={(event) => updateField('address', event.target.value)} error={errors.address} required /></div>
              <Field label="Code postal" name="postalCode" inputMode="numeric" autoComplete="postal-code" value={form.postalCode} onChange={(event) => updateField('postalCode', event.target.value)} error={errors.postalCode} required />
              <Field label="Ville" name="city" autoComplete="address-level2" value={form.city} onChange={(event) => updateField('city', event.target.value)} error={errors.city} required />
              <label className="block space-y-2 text-sm font-semibold sm:col-span-2">
                <span>Informations complémentaires <span className="font-normal text-chocolate-black/40">(optionnel)</span></span>
                <textarea name="additionalInfo" rows={3} value={form.additionalInfo} onChange={(event) => updateField('additionalInfo', event.target.value)} className="field resize-none font-normal" placeholder=" Digitale, étage, instructions…" />
              </label>
            </div>
            <fieldset className="mt-7">
              <legend className="text-sm font-semibold">Mode de livraison</legend>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {deliveryOptions.map((option) => (
                  <label key={option.id} className={cn('cursor-pointer rounded-2xl border p-4 transition', form.deliveryMode === option.id ? 'border-chocolate-black bg-beige/60' : 'border-chocolate-black/15 hover:border-chocolate-black/40')}>
                    <input type="radio" name="deliveryMode" value={option.id} checked={form.deliveryMode === option.id} onChange={() => updateField('deliveryMode', option.id)} className="sr-only" />
                    <span className="block text-sm font-bold">{option.label}</span>
                    <span className="mt-1 block text-xs leading-5 text-chocolate-black/50">{option.description}</span>
                    <span className="mt-3 block text-sm font-bold">{option.price === 0 ? 'Offerte' : formatPrice(option.price)}</span>
                  </label>
                ))}
              </div>
              {errors.deliveryMode && <p className="mt-2 text-xs text-red-700">{errors.deliveryMode}</p>}
            </fieldset>
          </div>
          <div className="rounded-4xl border border-caramel/40 bg-caramel/10 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <CreditCard className="mt-1 h-6 w-6 shrink-0 text-chocolate-milk" />
              <div>
                <h2 className="font-display text-2xl font-medium">Paiement DEMO</h2>
                <p className="mt-2 text-sm leading-6 text-chocolate-black/60">Aucun paiement réel n’est disponible. Ne saisissez aucune information bancaire. L’intégration Stripe reste à connecter à un backend sécurisé.</p>
              </div>
            </div>
          </div>
          {formError && <p role="alert" className="rounded-2xl bg-red-700/10 p-4 text-sm font-semibold text-red-700">{formError}</p>}
        </div>
        <aside className="h-fit rounded-4xl bg-chocolate-black p-7 text-cream lg:sticky lg:top-40">
          <h2 className="font-display text-3xl font-medium">Votre commande</h2>
          <div className="mt-6 max-h-72 space-y-4 overflow-y-auto pr-2">
            {lines.map(({ product, quantity, lineTotal }) => (
              <div key={product.id} className="flex justify-between gap-4 text-sm">
                <span className="text-cream/65">{quantity} × {product.name}</span>
                <span className="shrink-0 font-semibold">{formatPrice(lineTotal)}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-cream/15 pt-5 text-sm text-cream/65">
            <div className="flex justify-between"><span>Sous-total</span><span>{formatPrice(subtotal)}</span></div>
            <div className="flex justify-between"><span>Livraison</span><span>{delivery === 0 ? 'Offerte' : formatPrice(delivery)}</span></div>
            <div className="flex justify-between border-t border-cream/15 pt-4 text-lg font-bold text-cream"><span>Total démo</span><span>{formatPrice(total)}</span></div>
          </div>
          <Button type="submit" variant="light" size="lg" loading={submitting} className="mt-7 w-full">
            <LockKeyhole className="h-4 w-4" /> Confirmer la commande démo
          </Button>
          <p className="mt-4 text-center text-[10px] uppercase tracking-[0.18em] text-cream/40">Simulation · aucune carte demandée</p>
        </aside>
      </form>
    </section>
  );
};
