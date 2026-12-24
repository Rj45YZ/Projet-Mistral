import { describe, expect, it } from 'vitest';
import type { CustomerDetails } from '../types';
import { validateCheckout, validateContact } from './validation';

const validCustomer: CustomerDetails = {
  firstName: 'Camille',
  lastName: 'Noir',
  email: 'camille@example.com',
  phone: '0612345678',
  address: '12 rue du Cacao',
  postalCode: '75011',
  city: 'Paris',
  additionalInfo: '',
  deliveryMode: 'standard',
};

describe('validateCheckout', () => {
  it('accepte une commande de démonstration valide', () => {
    expect(validateCheckout(validCustomer)).toEqual({});
  });

  it('signale les champs obligatoires et les formats invalides', () => {
    const errors = validateCheckout({ ...validCustomer, email: 'invalide', postalCode: '75', phone: '123' });
    expect(errors.email).toBeDefined();
    expect(errors.postalCode).toBeDefined();
    expect(errors.phone).toBeDefined();
  });
});

describe('validateContact', () => {
  it('refuse un message trop court', () => {
    const errors = validateContact({ name: 'Camille', email: 'camille@example.com', subject: 'Question', message: 'Court' });
    expect(errors.message).toBeDefined();
  });
});
