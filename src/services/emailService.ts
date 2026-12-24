import type { ContactMessage, Order } from '../types';

interface EmailEvent {
  type: 'order' | 'contact';
  id: string;
  recipient: string;
  payload: unknown;
  createdAt: string;
}

interface EmailResult {
  mode: 'simulation' | 'webhook';
  id: string;
}

const endpoint = import.meta.env.VITE_EMAIL_API_URL?.trim();

const saveDemoEmail = (event: EmailEvent) => {
  const key = 'ronde-noire-emails';
  try {
    const current = JSON.parse(window.localStorage.getItem(key) ?? '[]') as EmailEvent[];
    window.localStorage.setItem(key, JSON.stringify([...current, event]));
  } catch {
    window.localStorage.setItem(key, JSON.stringify([event]));
  }
};

const deliver = async (event: EmailEvent): Promise<EmailResult> => {
  if (!endpoint) {
    saveDemoEmail(event);
    return { mode: 'simulation', id: event.id };
  }
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(event),
  });
  if (!response.ok) throw new Error(`Email service unavailable: ${response.status}`);
  return { mode: 'webhook', id: event.id };
};

export const sendOrderEmails = async (order: Order): Promise<EmailResult> => {
  const event: EmailEvent = {
    type: 'order',
    id: order.id,
    recipient: order.customer.email,
    payload: { order, notification: 'admin@rondenoire.demo' },
    createdAt: new Date().toISOString(),
  };
  if (endpoint) return deliver(event);
  saveDemoEmail(event);
  saveDemoEmail({ ...event, id: `${order.id}-admin`, recipient: 'admin@rondenoire.demo' });
  return { mode: 'simulation', id: order.id };
};

export const sendContactEmail = async (message: ContactMessage): Promise<EmailResult> =>
  deliver({
    type: 'contact',
    id: message.id,
    recipient: 'admin@rondenoire.demo',
    payload: message,
    createdAt: new Date().toISOString(),
  });
