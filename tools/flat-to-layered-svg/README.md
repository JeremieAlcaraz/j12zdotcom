# Flat to Layered SVG

Pipeline expérimentale pour transformer une **illustration flat** en **SVG propre, éditable et organisé par calques nommés**.

Nom choisi et appliqué :

```txt
flat-to-layered-svg
```

Pourquoi ce nom :

- `flat` : précise le type d'images ciblées, plutôt illustrations simples que photos ;
- `to` : indique la transformation ;
- `layered-svg` : indique le résultat attendu, un SVG structuré en calques ;
- le nom reste court et facile à taper.

## Démo incluse

Image source :

```txt
input/badge-ticket-rose-double.png
```

SVG généré :

```txt
output/badge-ticket-clean-layered.svg
```

## Principe

On ne cherche pas à vectoriser chaque pixel.

On cherche à reconstruire l'image sous forme de **formes sémantiques** : corps du ticket, ombre, texte, yeux, joues, cœur, badge, etc.

La pipeline est donc hybride :

```txt
CLI = mesure, extraction, contours, couleurs, automatisation
AI = compréhension visuelle, regroupement, nommage, arbitrage
SVG programmatique = rendu propre, stable, éditable
```

## Workflow global

```txt
1. Image source PNG
   input/badge-ticket-rose-double.png
        ↓

2. Analyse automatique CLI
   scripts/extract_color_contours.py
        ↓
   Détection approximative :
   - zones roses
   - zones blanches
   - zones bordeaux
   - contours
   - bounding boxes
        ↓

3. Rapport brut
   output/raw-contours.json
        ↓

4. Vectorisation brute optionnelle
   ImageMagick / Potrace / Inkscape
        ↓
   output/noisy-trace.svg
        ↓

5. Consolidation AI / humaine
   prompts/consolidate-vector-paths.md
        ↓
   Décisions :
   - fusionner les paths similaires
   - supprimer les artefacts
   - remplacer les formes simples par primitives SVG
   - remplacer les ombres par filtres SVG
   - remplacer les pointillés par stroke-dasharray
   - intégrer les découpes dans les silhouettes
        ↓

6. Reconstruction SVG propre
   scripts/generate_clean_svg.py
        ↓
   Création de calques nommés
        ↓

7. SVG final éditable
   output/badge-ticket-clean-layered.svg
        ↓

8. Optimisation finale optionnelle
   svgo / inkscape
        ↓
   output/badge-ticket-clean-layered.optimized.svg
```

## Mermaid

```mermaid
flowchart TD
    A[Image source PNG] --> B[Analyse CLI avec OpenCV]
    B --> C[Contours et couleurs brutes]
    C --> D[Rapport raw-contours.json]

    A --> E[Vectorisation brute optionnelle]
    E --> F[noisy-trace.svg]

    D --> G[Consolidation AI / humaine]
    F --> G

    G --> H[Décisions de nettoyage]
    H --> H1[Fusionner paths similaires]
    H --> H2[Remplacer formes simples par primitives]
    H --> H3[Recréer ombres avec filtres SVG]
    H --> H4[Nommer chaque calque]
    H --> H5[Corriger ordre d'empilement]

    H --> I[generate_clean_svg.py]
    I --> J[SVG propre calqué]
    J --> K[Optimisation SVGO optionnelle]
```

## Structure du projet

```txt
flat-to-layered-svg/
├── AGENTS.md
├── README.md
├── justfile
├── requirements.txt
├── input/
│   └── badge-ticket-rose-double.png
├── output/
│   └── badge-ticket-clean-layered.svg
├── prompts/
│   └── consolidate-vector-paths.md
├── scripts/
│   ├── extract_color_contours.py
│   └── generate_clean_svg.py
└── skills/
    └── flat-to-layered-svg/
        ├── SKILL.md
        └── references/
            └── workflow.md
```

## Installation

```bash
cd ~/code/j12zdotcom/dev/tools/flat-to-layered-svg
just setup
```

Si `just` n'est pas installé :

```bash
brew install just
```

Dépendances optionnelles :

```bash
brew install potrace imagemagick svgo inkscape
```

## Commandes simples

Lister les commandes :

```bash
just --list
```

Analyser l'image :

```bash
just analyze
```

Générer le SVG propre :

```bash
just generate
```

Ouvrir le SVG :

```bash
just open
```

Générer puis ouvrir :

```bash
just preview
```

Optimiser :

```bash
just optimize
```

Nettoyer les sorties :

```bash
just clean
```

## Calques de la démo

Le SVG de démo utilise cette pile :

```txt
01_background_white
02_shadow_ticket_soft
03_ticket_body_pink
04_ticket_bottom_shadow
05_ticket_cutout_left
06_ticket_cutout_right
07_divider_dashed_vertical
08_sparkle_top_left
09_text_ticket
10_face_cheek_left
11_face_cheek_right
12_face_eye_left
13_face_eye_right
14_face_mouth_smile
15_sparkle_bottom_center
16_heart_white
17_text_event
18_badge_shadow_soft
19_badge_outline_white
20_badge_body_pink
21_badge_text_x2
```

Note : les cutouts latéraux sont intégrés dans la silhouette du ticket. Les calques `05` et `06` restent documentaires pour conserver la nomenclature, mais ils ne dessinent pas de cercles blancs par-dessus.

## Reproductibilité sur d'autres images

La pipeline est facilement reproductible pour des images du même esprit :

- logos simples ;
- stickers ;
- badges ;
- pictogrammes ;
- icônes ;
- illustrations flat ;
- mascottes simples ;
- tickets, étiquettes, labels ;
- illustrations UI.

Elle fonctionne bien quand l'image contient :

- peu de couleurs ;
- des formes nettes ;
- des aplats ou gradients simples ;
- des contours lisibles ;
- peu de texture ;
- peu de détails photographiques ;
- des formes géométriques ou semi-géométriques.

Elle est moins adaptée pour :

- photos réalistes ;
- peintures très texturées ;
- images avec beaucoup de détails ;
- personnages complexes ;
- ombres très organiques ;
- objets avec reflets complexes ;
- arrière-plans chargés.

## Ce qui change d'une image à l'autre

Le workflow reste le même :

```txt
image source
→ analyse couleurs / contours
→ vectorisation brute éventuelle
→ identification des formes
→ regroupement par calques
→ reconstruction SVG propre
→ optimisation
```

Mais il faut adapter :

- la liste des calques ;
- les primitives à utiliser ;
- les couleurs à échantillonner ;
- les règles de consolidation ;
- le script de génération ;
- le prompt de consolidation.

## Vers une version plus générique

Une future version pourrait fonctionner avec un fichier de configuration par image :

```yaml
layers:
  - id: 01_background
    type: rect
    color: "#ffffff"

  - id: 02_main_shape
    type: traced_contour
    source: pink_largest_contour

  - id: 03_eye_left
    type: circle
    source: dark_blob_1

  - id: 04_eye_right
    type: circle
    source: dark_blob_2

  - id: 05_text
    type: text
    value: "TICKET"
```

Ce projet est pour l'instant une démo concrète, mais la logique peut devenir une pipeline configurable.

## Rôle de l'AI

L'AI sert surtout à :

- reconnaître les grandes formes visuelles ;
- décider quels paths doivent être fusionnés ;
- attribuer les noms de calques ;
- remplacer certaines formes vectorisées trop complexes par des primitives propres ;
- vérifier l'ordre d'empilement ;
- comparer le rendu SVG final à l'image originale.

Exemple : si une vectorisation brute sort 300 paths roses :

```txt
- 180 paths = texture / anti-aliasing du ticket → fusionner ou supprimer
- 12 paths = ombre douce → remplacer par un filtre SVG
- 4 paths = joue gauche → remplacer par ellipse
- 30 paths = texte → garder en texte ou convertir proprement en paths à l'export
```

## Critère de réussite

Un bon résultat n'est pas seulement visuellement proche.

Il doit être :

- éditable ;
- lisible ;
- organisé ;
- nommé ;
- compact ;
- reproductible ;
- fidèle au rôle visuel des formes.
