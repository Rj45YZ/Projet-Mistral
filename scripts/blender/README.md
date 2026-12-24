# Générateur Blender

`generate_donuts.py` est un script Blender Python destiné à produire les six saveurs dans une session Blender avec Cycles.

## Prérequis

- Blender 4.x avec Cycles
- Python inclus dans Blender
- Un dossier de sortie accessible en écriture

## Génération des scènes et des GLB

Depuis la racine du projet :

```bash
blender --background --python scripts/blender/generate_donuts.py
```

Les fichiers sont écrits dans `public/models/donuts/blender/` :

- six fichiers `.blend` masters avec collections, matériaux, caméras, lumières et animations ;
- six fichiers `.glb` exportés depuis Blender.

Le script configure une pâte organique, un glaçage indépendant avec Solidify, des toppings géométriques, des matériaux PBR avec bump, des lumières studio, une caméra animée et une animation de lévitation/rotation. Pour Strawberry Dream, il tente d’ajouter les vermicelles avec Geometry Nodes ; une génération individuelle sert de fallback si l’API Geometry Nodes n’est pas disponible.

## Rendu 4K transparent

```bash
blender --background --python scripts/blender/generate_donuts.py -- --render
```

Les rendus sont écrits en PNG 3840 × 3840 avec fond transparent et colorimétrie AgX. Ce rendu peut être long sur CPU.

## État dans cet environnement

Blender n’est pas installé dans le sandbox et le module Python `bpy` n’est pas disponible. Le script a seulement été vérifié syntaxiquement. Aucun `.blend`, GLB Blender ou rendu Cycles n’est inclus ou prétendu comme produit.

Les six GLB à la racine de `public/models/donuts/` sont des assets web distincts, générés avec Three.js par `scripts/generate-donuts.mjs`.

## Optimisation restante

Pour une production finale, il reste à :

- valider visuellement les masters dans Blender ;
- créer les versions WEB avec LOD et textures compressées ;
- générer les normal maps depuis les masters ;
- appliquer Draco ou Meshopt et KTX2 si le pipeline le justifie ;
- produire les séquences WebP/AVIF pour les simulations de liquide trop coûteuses en temps réel.
