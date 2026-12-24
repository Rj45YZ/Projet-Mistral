import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from './cartStore';

describe('cartStore', () => {
  beforeEach(() => {
    useCartStore.getState().clearCart();
    window.localStorage.clear();
  });

  it('ajoute, modifie et retire un produit', () => {
    useCartStore.getState().addItem('rn-001', 2);
    useCartStore.getState().addItem('rn-001', 1);
    expect(useCartStore.getState().items).toEqual([{ productId: 'rn-001', quantity: 3 }]);
    useCartStore.getState().updateQuantity('rn-001', 1);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
    useCartStore.getState().removeItem('rn-001');
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('ouvre le panier lors d’un ajout', () => {
    useCartStore.getState().closeCart();
    useCartStore.getState().addItem('rn-002');
    expect(useCartStore.getState().isOpen).toBe(true);
  });
});
