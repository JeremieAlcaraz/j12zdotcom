# AGENTS.md — Flat to Layered SVG

## Mission

Ce projet démontre une pipeline de **vectorisation hybride** : transformer une image illustrée en SVG propre, lisible, éditable et organisé par calques nommés.

L'objectif n'est pas de tracer tous les pixels. L'objectif est de :

1. détecter les formes candidates ;
2. comprendre leur rôle visuel ;
3. reconstruire les formes simples en primitives SVG ;
4. consolider les chemins trop fragmentés ;
5. produire un SVG avec une pile de calques stable.

## Nom du projet

Nom choisi : `flat-to-layered-svg`

Pourquoi :

- `flat` précise que la pipeline cible surtout les illustrations simples, badges, stickers, icônes et pictogrammes ;
- `to` indique la transformation ;
- `layered-svg` décrit le résultat : un SVG éditable avec des calques nommés ;
- le nom est plus court que `flat-illustration-layered-svg-vectorizer` tout en restant explicite.

## Règles de travail pour les agents

- Lire `README.md` avant de modifier la pipeline.
- Utiliser `just --list` pour découvrir les commandes disponibles.
- Ne pas déplacer l'image source hors de `input/` sans mettre à jour la documentation.
- Ne pas générer de SVG final avec des paths anonymes hors de groupes nommés.
- Préserver les IDs de calques dans le SVG final.
- Préférer des primitives SVG aux traces pixelisées quand c'est possible :
  - cercle pour les yeux ;
  - ellipse pour les joues ;
  - ligne avec `stroke-dasharray` pour les pointillés ;
  - filtres SVG pour les ombres ;
  - Bézier simple pour les sourires ;
  - texte éditable tant que possible.
- Si une vectorisation brute produit trop de paths, consolider par :
  - couleur ;
  - position ;
  - rôle visuel ;
  - ordre d'empilement ;
  - similarité de forme.

## Commandes utiles

```bash
just setup      # créer l'environnement Python et installer les dépendances
just analyze    # extraire les contours/couleurs bruts
just generate   # générer le SVG propre calqué
just open       # ouvrir le SVG généré
just optimize   # optimiser le SVG si svgo est disponible
just clean      # nettoyer les outputs générés
```

## Sorties attendues

- `output/raw-contours.json` : rapport brut d'analyse par couleurs/contours.
- `output/badge-ticket-clean-layered.svg` : SVG propre et calqué.
- `output/badge-ticket-clean-layered.optimized.svg` : SVG optimisé optionnel.

## Critères qualité

Un SVG est considéré satisfaisant si :

- chaque forme visible appartient à un groupe `<g id="...">` nommé ;
- les formes simples ne sont pas des nuages de paths ;
- les ombres sont recréées en filtres ou formes simples ;
- les couleurs sont calibrées depuis l'image ou justifiées ;
- l'ordre d'empilement correspond à l'image source ;
- le résultat est éditable dans Figma, Illustrator, Inkscape ou un éditeur SVG.
