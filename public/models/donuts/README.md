# Modèles 3D

La version de démonstration utilise des donuts 3D procéduraux générés avec Three.js dans `src/components/products/Donut3D.tsx`.

Pour remplacer ces modèles par des assets Blender :

1. Créer les modèles originaux dans Blender.
2. Exporter chaque donut en GLB dans `public/models/donuts/`.
3. Optimiser les textures et limiter les polygones pour le web.
4. Remplacer la géométrie procédurale par `useGLTF` dans `Donut3D.tsx`.
5. Conserver les props `variant`, `animated` et `interactive` pour ne pas modifier les pages.

Aucun fichier `.blend` ou `.glb` n'est inclus dans cette version de démonstration.
