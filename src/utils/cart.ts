import { deliveryOptions, freeShippingThreshold } from '../data/site';
import { getProductById } from '../data/products';
import type { CartItem, DeliveryMode, Product } from '../types';

export interface CartLine {
  product: Product;
  quantity: number;
  lineTotal: number;
}

export const getCartLines = (items: CartItem[]): CartLine[] =>
  items.flatMap((item) => {
    const product = getProductById(item.productId);
    if (!product) return [];
    return [{ product, quantity: item.quantity, lineTotal: product.price * item.quantity }];
  });

export const calculateTotals = (items: CartItem[], deliveryMode: DeliveryMode = 'standard') => {
  const lines = getCartLines(items);
  const subtotal = lines.reduce((total, line) => total + line.lineTotal, 0);
  const option = deliveryOptions.find((delivery) => delivery.id === deliveryMode) ?? deliveryOptions[0];
  const freeStandard = deliveryMode === 'standard' && subtotal >= freeShippingThreshold && subtotal > 0;
  const delivery = subtotal === 0 || freeStandard ? 0 : option.price;
  return {
    lines,
    subtotal,
    delivery,
    total: subtotal + delivery,
    freeStandard,
  };
};
