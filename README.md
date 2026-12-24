# RONDE NOIRE

Boutique e-commerce premium fictive dédiée aux donuts au chocolat. Cette version remplace entièrement l’ancienne application du dépôt et fonctionne en mode démonstration.

## Stack

- React, TypeScript et Vite
- Tailwind CSS
- GSAP et ScrollTrigger
- React Three Fiber et Three.js
- Zustand avec persistance localStorage
- React Router
- Vitest et Testing Library

## Installation

```bash
npm install
npm run dev
```

Le serveur de développement écoute uniquement sur `127.0.0.1:5173`.

```bash
npm run typecheck
npm test
npm run test:e2e
npm run build
npm run preview
```

Le serveur de prévisualisation écoute uniquement sur `127.0.0.1:4173`.

Pour installer le navigateur des tests E2E :

```bash
npx playwright install chromium
```

Les tests E2E construisent l’application et la servent localement sur `127.0.0.1:4173` avec un fallback SPA.

## Fonctionnalités opérationnelles

- Accueil immersif avec donut 3D animé, titre animé et parallaxes GSAP
- Expérience 3D dédiée avec six saveurs GLB, transitions, scroll, macro, lévitation et glaçage interactif
- Boutique avec 8 produits fictifs, recherche, catégories et tris
- Fiches produit avec modèle 3D manipulable à la souris
- Panier latéral et page panier persistants
- Modification des quantités, suppression et calcul des totaux
- Livraison standard offerte à partir de 60 € en démonstration
- Checkout avec validation complète des champs
- Paiement fictif sans aucune donnée bancaire
- Commande de démo avec identifiant et page de confirmation
- Contact avec validation et enregistrement local
- Pages légales, 404, navigation mobile et accessibilité clavier de base
- Respect de `prefers-reduced-motion`

## Données de démonstration

Les produits, prix, notes, allergènes, coordonnées et commandes sont fictifs. Les commandes, messages et emails simulés sont stockés dans le `localStorage` du navigateur sous les clés `ronde-noire-orders`, `ronde-noire-messages`, `ronde-noire-emails` et `ronde-noire-cart`.

Aucun paiement réel n’est disponible. Aucune information bancaire ne doit être saisie.

## Emails

Sans configuration, les emails client et administrateur sont simulés et enregistrés localement. Aucun email réel n’est affirmé comme envoyé.

Pour préparer une intégration réelle, copiez `.env.example` en `.env` et renseignez :

```bash
VITE_EMAIL_API_URL=https://votre-backend.example/api/emails
```

Le backend doit recevoir les événements JSON, conserver la destinataire administrateur et les clés du provider email côté serveur. Ne placez jamais de secret dans une variable `VITE_` : toutes les variables exposées au frontend sont publiques. Le frontend ne gère pas Stripe ; un paiement réel nécessiterait un backend avec des intent payments sécurisés.

## Modèles 3D

La page `/experience` utilise six vrais fichiers GLB générés avec Three.js dans `public/models/donuts/` : Strawberry Dream, Chocolate Explosion, Pistachio Cream, Cookies & Cream, Salted Caramel et Blueberry Fantasy. Les modèles comprennent une pâte organique, un glaçage indépendant, des coulures, des microbulles et des toppings géométriques.

Le générateur web est `scripts/generate-donuts.mjs`. Un script Blender reproductible est également fourni dans `scripts/blender/`, mais Blender n’est pas disponible dans cet environnement : aucun fichier `.blend` ou rendu Cycles n’est inclus. Consultez `public/models/donuts/README.md` et `scripts/blender/README.md` pour les commandes et les limites exactes.

## Structure

```text
src/
  animations/
  components/
    premium/
  data/
  hooks/
  pages/
  services/
  stores/
  types/
  utils
public/
  models/donuts/
  textures/
```
