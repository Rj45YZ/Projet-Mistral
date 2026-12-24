import { describe, expect, it } from 'vitest';
import { calculateTotals, getCartLines } from './cart';

describe('calculateTotals', () => {
  it('calcule les lignes et la livraison standard', () => {
    const result = calculateTotals([{ productId: 'rn-001', quantity: 2 }], 'standard');
    expect(getCartLines([{ productId: 'rn-001', quantity: 2 }])).toHaveLength(1);
    expect(result.subtotal).toBeCloseTo(8.4);
    expect(result.delivery).toBeCloseTo(4.9);
    expect(result.total).toBeCloseTo(13.3);
  });

  it('offre la livraison standard à partir de 60 euros', () => {
    const result = calculateTotals([{ productId: 'rn-005', quantity: 12 }], 'standard');
    expect(result.freeStandard).toBe(true);
    expect(result.delivery).toBe(0);
  });

  it('ne facture pas de livraison pour un panier vide', () => {
    expect(calculateTotals([]).total).toBe(0);
  });
});
