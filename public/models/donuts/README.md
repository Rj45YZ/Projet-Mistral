# Modèles 3D

Six modèles GLB sont présents dans ce dossier :

- `strawberry-dream.glb`
- `chocolate-explosion.glb`
- `pistachio-cream.glb`
- `cookies-cream.glb`
- `salted-caramel.glb`
- `blueberry-fantasy.glb`

Ils sont générés concrètement par `scripts/generate-donuts.mjs` avec Three.js et `GLTFExporter`. Chaque scène contient une pâte organique, indexée, un glaçage indépendant avec coulures, des microbulles géométriques, des toppings réels et, pour Salted Caramel, un filet de caramel.

Pour régénérer les assets :

```bash
node scripts/generate-donuts.mjs
```

Le fichier `manifest.json` décrit les saveurs et les couleurs de fond. Les modèles sont utilisés par la page `/experience` avec `useGLTF`.

## Limites de cette version

Les fichiers GLB ci-dessus sont des exports Three.js, pas des exports Blender. Aucun fichier `.blend`, rendu Cycles 4K, texture 4K/8K, compression Draco/Meshopt ou KTX2 n’est inclus dans cette version.

Un script Blender reproductible est fourni dans `scripts/blender/generate_donuts.py`. Blender n’étant pas disponible dans l’environnement de développement, ce script n’a pas été exécuté et aucun fichier Blender n’est présenté comme livré.

Pour produire les versions Blender sur une machine avec Blender :

```bash
blender --background --python scripts/blender/generate_donuts.py
```

Voir `scripts/blender/README.md` pour les renders et les options.
