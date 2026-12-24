export const formatPrice = (value: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(value);

export const cn = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');
