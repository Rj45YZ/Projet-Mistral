import { useDocumentTitle } from '../hooks/useDocumentTitle';

const content = {
  mentions: {
    title: 'Mentions légales',
    intro: 'RONDE NOIRE est une marque fictive créée pour cette démonstration e-commerce.',
    sections: [
      { title: 'Éditeur', text: 'Site de démonstration sans entité commerciale réelle. Aucune commande, livraison ou prestation n’est réellement fournie.' },
      { title: 'Données', text: 'Les produits, prix, avis, allergènes et coordonnées sont fictifs. Les formulaires enregistrent des données uniquement dans le stockage local de votre navigateur.' },
      { title: 'Emails et paiement', text: 'Aucun email réel n’est envoyé sans webhook backend configuré. Aucun paiement réel n’est collecté.' },
    ],
  },
  cgu: {
    title: 'Conditions générales',
    intro: 'Ces conditions décrivent une expérience de démonstration et non une vente réelle.',
    sections: [
      { title: 'Commandes', text: 'Les commandes sont générées localement avec un identifiant fictif. Elles ne constituent pas une commande commerciale.' },
      { title: 'Livraison', text: 'Les modes et délais de livraison sont simulés. Aucun colis ne sera expédié.' },
      { title: 'Responsabilité', text: 'Le projet est fourni à but de démonstration. Les données produits et allergènes ne doivent pas être utilisées pour une consommation réelle.' },
    ],
  },
};

export const LegalPage = ({ type }: { type: keyof typeof content }) => {
  const page = content[type];
  useDocumentTitle(`${page.title} — RONDE NOIRE`);
  return (
    <section className="section-shell py-14 lg:py-20">
      <div className="mx-auto max-w-3xl">
        <p className="eyebrow text-chocolate-milk">Information de démonstration</p>
        <h1 className="display-title mt-4 text-5xl sm:text-6xl">{page.title}</h1>
        <p className="mt-6 text-base leading-7 text-chocolate-black/60">{page.intro}</p>
        <div className="mt-10 space-y-8">
          {page.sections.map((section) => (
            <article key={section.title} className="border-t border-chocolate-black/10 pt-6">
              <h2 className="font-display text-2xl font-medium">{section.title}</h2>
              <p className="mt-3 text-sm leading-7 text-chocolate-black/60">{section.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
