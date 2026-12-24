import type { DeliveryMode, ProductCategory } from '../types';

export const brand = {
  name: 'RONDE NOIRE',
  legalName: 'RONDE NOIRE — Maison fictive de donuts',
  slogan: 'Une bouchée. Et le monde s’arrête.',
  description: 'Des donuts au chocolat pensés comme de petits objets de désir. Boutique de démonstration.',
  email: 'bonjour@rondenoire.demo',
  demo: true,
};

export const collections: { name: ProductCategory; description: string }[] = [
  { name: 'Classiques', description: 'Les essentiels au chocolat, intemporels.' },
  { name: 'Signatures', description: 'Des créations intenses et recherchées.' },
  { name: 'Croquants', description: 'Caramel, noisettes et textures généreuses.' },
  { name: 'Blancs', description: 'Douceur chocolatée et finitions élégantes.' },
];

export const deliveryOptions: { id: DeliveryMode; label: string; description: string; price: number }[] = [
  { id: 'standard', label: 'Livraison standard', description: 'Sous 2 à 4 jours — démo', price: 4.9 },
  { id: 'express', label: 'Livraison express', description: 'Sous 24 heures — démo', price: 9.9 },
  { id: 'pickup', label: 'Retrait en boutique', description: 'Point de retrait fictif — démo', price: 0 },
];

export const freeShippingThreshold = 60;
