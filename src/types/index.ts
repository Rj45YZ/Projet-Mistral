export type DonutVariant =
  | 'choco-classic'
  | 'double-chocolate'
  | 'caramel-crunch'
  | 'white-choco'
  | 'noir-intense'
  | 'pralinoise'
  | 'hazelnut-crunch'
  | 'cookie-cacao';

export type ProductCategory = 'Classiques' | 'Signatures' | 'Croquants' | 'Blancs';

export interface Product {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  longDescription: string;
  price: number;
  category: ProductCategory;
  rating: number;
  reviews: number;
  variant: DonutVariant;
  ingredients: string[];
  allergens: string[];
  badge?: string;
  bestSeller?: boolean;
}

export interface CartItem {
  productId: string;
  quantity: number;
}

export type DeliveryMode = 'standard' | 'express' | 'pickup';

export interface CustomerDetails {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  postalCode: string;
  city: string;
  additionalInfo: string;
  deliveryMode: DeliveryMode;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  variant: DonutVariant;
}

export interface Order {
  id: string;
  items: OrderItem[];
  customer: CustomerDetails;
  subtotal: number;
  delivery: number;
  total: number;
  createdAt: string;
  status: 'demo';
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}
