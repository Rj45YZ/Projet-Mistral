import { useState } from 'react';
import type { FormEvent } from 'react';
import { Mail, Send } from 'lucide-react';
import { Field } from '../components/forms/Field';
import { Button } from '../components/ui/Button';
import { brand } from '../data/site';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { createDemoId, saveContactMessage } from '../services/demoService';
import { sendContactEmail } from '../services/emailService';
import { cn } from '../utils/format';
import { validateContact } from '../utils/validation';
import type { ContactErrors } from '../utils/validation';

const initialForm = { name: '', email: '', subject: '', message: '' };

export const ContactPage = () => {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  useDocumentTitle('Contact — RONDE NOIRE');

  const updateField = (key: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
    setFeedback(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateContact(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    setSending(true);
    setFeedback(null);
    const message = { ...form, id: createDemoId('MSG'), createdAt: new Date().toISOString() };
    try {
      saveContactMessage(message);
    } catch {
      setFeedback({ type: 'error', text: 'Le message n’a pas pu être enregistré dans le stockage local.' });
      setSending(false);
      return;
    }
    try {
      const result = await sendContactEmail(message);
      setFeedback({
        type: 'success',
        text: result.mode === 'simulation'
          ? 'Message enregistré en mode simulation. Aucun email réel n’a été envoyé.'
          : 'Message transmis au webhook configuré. La délivrabilité dépend de votre backend.',
      });
      setForm(initialForm);
    } catch {
      setFeedback({ type: 'error', text: 'Message enregistré localement, mais la notification email n’a pas pu être envoyée.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="section-shell py-14 lg:py-20">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <p className="eyebrow text-chocolate-milk">Contact démo</p>
          <h1 className="display-title mt-4 text-5xl sm:text-6xl lg:text-7xl">Parlons<br /><span className="italic text-caramel">chocolat.</span></h1>
          <p className="mt-6 max-w-md text-sm leading-7 text-chocolate-black/60">Une question sur la boutique fictive, une idée de collaboration ou simplement envie de dire bonjour ?</p>
          <div className="mt-10 space-y-5 border-t border-chocolate-black/10 pt-8 text-sm">
            <div className="flex items-center gap-3"><Mail className="h-4 w-4 text-caramel" /><span>{brand.email}</span></div>
            <p className="text-chocolate-black/50">Réponse fictive sous 48h · Aucun email réel sans configuration.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="rounded-4xl bg-offwhite p-6 sm:p-8" noValidate>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nom" name="name" autoComplete="name" value={form.name} onChange={(event) => updateField('name', event.target.value)} error={errors.name} required />
            <Field label="Email" name="email" type="email" autoComplete="email" value={form.email} onChange={(event) => updateField('email', event.target.value)} error={errors.email} required />
          </div>
          <label className="mt-5 block space-y-2 text-sm font-semibold">
            <span>Sujet</span>
            <input name="subject" value={form.subject} onChange={(event) => updateField('subject', event.target.value)} className={cn('field font-normal', errors.subject && 'field-error')} aria-invalid={Boolean(errors.subject)} required />
            {errors.subject && <span className="block text-xs font-medium text-red-700">{errors.subject}</span>}
          </label>
          <label className="mt-5 block space-y-2 text-sm font-semibold">
            <span>Message</span>
            <textarea name="message" rows={6} value={form.message} onChange={(event) => updateField('message', event.target.value)} className={cn('field resize-none font-normal', errors.message && 'field-error')} aria-invalid={Boolean(errors.message)} placeholder="Votre message de démonstration…" required />
            {errors.message && <span className="block text-xs font-medium text-red-700">{errors.message}</span>}
          </label>
          {feedback && <p role="status" className={cn('mt-5 rounded-2xl p-4 text-sm font-semibold', feedback.type === 'success' ? 'bg-green-800/10 text-green-800' : 'bg-red-700/10 text-red-700')}>{feedback.text}</p>}
          <Button type="submit" size="lg" loading={sending} className="mt-7 w-full sm:w-auto"><Send className="h-4 w-4" /> Envoyer en démo</Button>
          <p className="mt-4 text-xs leading-5 text-chocolate-black/45">Le message est toujours enregistré localement. L’email réel nécessite un backend et une configuration externe.</p>
        </form>
      </div>
    </section>
  );
};
