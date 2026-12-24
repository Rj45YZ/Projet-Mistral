export const premiumVariants = [
  'strawberry-dream',
  'chocolate-explosion',
  'pistachio-cream',
  'cookies-cream',
  'salted-caramel',
  'blueberry-fantasy',
] as const;

export type PremiumVariant = (typeof premiumVariants)[number];

export interface PremiumFlavor {
  slug: PremiumVariant;
  name: string;
  tagline: string;
  description: string;
  icing: string;
  dough: string;
  background: string;
  accent: string;
  toppingLabel: string;
}

export const premiumFlavors: PremiumFlavor[] = [
  {
    slug: 'strawberry-dream',
    name: 'Strawberry Dream',
    tagline: 'Rose fraise & vermicelles',
    description: 'Un glaçage rose fraise généreux, des coulures douces et une pluie de vermicelles multicolores.',
    icing: '#F2A4B8',
    dough: '#E5B36E',
    background: '#F6C6D2',
    accent: '#D95D7A',
    toppingLabel: 'Vermicelles multicolores',
  },
  {
    slug: 'chocolate-explosion',
    name: 'Chocolate Explosion',
    tagline: 'Chocolat noir & copeaux',
    description: 'Un chocolat noir brillant, des copeaux irréguliers et une épaisseur de glaçage franchement gourmande.',
    icing: '#2B1512',
    dough: '#C98B4E',
    background: '#6B3828',
    accent: '#C78B50',
    toppingLabel: 'Éclats de chocolat',
  },
  {
    slug: 'pistachio-cream',
    name: 'Pistachio Cream',
    tagline: 'Pistache & fruits secs',
    description: 'Une crème verte pistache, des pistaches concassées et des éclats de fruits secs torréfiés.',
    icing: '#B7D6A0',
    dough: '#E2B77B',
    background: '#DDE8CE',
    accent: '#6E9B52',
    toppingLabel: 'Pistaches concassées',
  },
  {
    slug: 'cookies-cream',
    name: 'Cookies & Cream',
    tagline: 'Crème blanche & biscuit',
    description: 'Un glaçage blanc crémeux parsemé de morceaux de biscuits chocolatés et de miettes.',
    icing: '#FFF0D9',
    dough: '#DFAE70',
    background: '#E8D4B8',
    accent: '#6B3828',
    toppingLabel: 'Morceaux de biscuit',
  },
  {
    slug: 'salted-caramel',
    name: 'Salted Caramel',
    tagline: 'Caramel & fleur de sel',
    description: 'Un glaçage caramel ambré, un filet de caramel et des cristaux de fleur de sel.',
    icing: '#C78B50',
    dough: '#D9A15E',
    background: '#E8D4B8',
    accent: '#8A4B32',
    toppingLabel: 'Cristaux de fleur de sel',
  },
  {
    slug: 'blueberry-fantasy',
    name: 'Blueberry Fantasy',
    tagline: 'Myrtille & violet pastel',
    description: 'Un glaçage violet myrtille avec des éclats de fruits aux teintes naturellement variables.',
    icing: '#A99BD4',
    dough: '#DDB17A',
    background: '#D9D5EE',
    accent: '#625A9E',
    toppingLabel: 'Éclats de myrtille',
  },
];

export const getPremiumFlavor = (variant: PremiumVariant) =>
  premiumFlavors.find((flavor) => flavor.slug === variant) ?? premiumFlavors[0];
