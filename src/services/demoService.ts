import type { ContactMessage, Order } from '../types';

const readStorage = <T,>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key: string, value: unknown) => {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
};

export const getOrders = () => readStorage<Order[]>('ronde-noire-orders', []);
export const getOrderById = (id: string) => getOrders().find((order) => order.id === id);

export const saveOrder = (order: Order) => {
  writeStorage('ronde-noire-orders', [...getOrders(), order]);
  return order;
};

export const getContactMessages = () => readStorage<ContactMessage[]>('ronde-noire-messages', []);

export const saveContactMessage = (message: ContactMessage) => {
  writeStorage('ronde-noire-messages', [...getContactMessages(), message]);
  return message;
};

export const createDemoId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
