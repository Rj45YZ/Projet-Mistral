import type { ContactMessage, CustomerDetails } from '../types';

export type CheckoutErrors = Partial<Record<keyof CustomerDetails, string>>;
export type ContactErrors = Partial<Record<keyof Omit<ContactMessage, 'id' | 'createdAt'>, string>>;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateCheckout = (values: CustomerDetails): CheckoutErrors => {
  const errors: CheckoutErrors = {};
  if (!values.firstName.trim()) errors.firstName = 'Prénom requis.';
  if (!values.lastName.trim()) errors.lastName = 'Nom requis.';
  if (!emailPattern.test(values.email.trim())) errors.email = 'Adresse email invalide.';
  if (!/^(?:\+33|0)[1-9]\d{8}$/.test(values.phone.replace(/[\s.-]/g, ''))) {
    errors.phone = 'Téléphone invalide. Exemple : 0612345678.';
  }
  if (!values.address.trim()) errors.address = 'Adresse requise.';
  if (!/^\d{5}$/.test(values.postalCode.trim())) errors.postalCode = 'Code postal à 5 chiffres.';
  if (!values.city.trim()) errors.city = 'Ville requise.';
  if (!['standard', 'express', 'pickup'].includes(values.deliveryMode)) {
    errors.deliveryMode = 'Mode de livraison invalide.';
  }
  return errors;
};

export const validateContact = (values: Pick<ContactMessage, 'name' | 'email' | 'subject' | 'message'>): ContactErrors => {
  const errors: ContactErrors = {};
  if (!values.name.trim()) errors.name = 'Nom requis.';
  if (!emailPattern.test(values.email.trim())) errors.email = 'Adresse email invalide.';
  if (!values.subject.trim()) errors.subject = 'Sujet requis.';
  if (values.message.trim().length < 10) errors.message = 'Message de 10 caractères minimum.';
  return errors;
};
