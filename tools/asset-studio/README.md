# Asset Studio

Outil interne pour générer les assets visuels SVG (events + shop) à partir du contenu du site.

> Migration: ancien chemin `tools/event-cover-generator` renommé en `tools/asset-studio`.

## Deux modes

### UI — Preview & design (`pnpm dev`)
Sandbox standalone avec des données mock (`src/data/events.ts`).  
Utile pour designer le template sans lancer toute la stack.

Routes UI:
- `/` : home menu (events / shop)
- `/events-playground` : event cover editor
- `/demo` : demo page events
- `/shop-playground` : playground shop covers (issue #422)

> **Future** : option pour charger les vrais events depuis `apps/web/src/content/events/`
> afin de prévisualiser sans passer par la CLI.

### CLI — Génération réelle (`just covers`)

> Désactivée pour les events : les dessins sont faits à la main et seraient écrasés.
> TODO : refaire ce générateur selon la nouvelle charte. `COVERS_GENERATOR=1` le relance.

Lit les fichiers `.md` de `apps/web/src/content/events/` et génère les SVG dans
`apps/web/public/covers/events/`. À relancer après tout changement de métadonnées d'event.

```bash
# Depuis la racine du monorepo
just covers
```

## Données d'un event (frontmatter `.md`)

| Champ | Rôle |
|---|---|
| `eventDate` | Date ISO — source de vérité pour la cover (jour, mois, jour de semaine) |
| `date` | String legacy d'affichage — fallback si `eventDate` absent |
| `time` | Heure de début (ex: `18h30 à 20h30`) |
| `location` | Lieu affiché sur la cover |
| `mode` | `presentiel` / `en-ligne` / `hybride` |
| `canonicalFormat` | Type d'event affiché (ex: `atelier`, `meetup`) |
| `mascotPosture` | `pointing` / `waving` / `neutral` — déterministe par slug si absent |
| `excerpt` | Sous-titre (tronqué à 4 mots sur la cover) |

## Formats générés

| Fichier | Dimensions | Usage |
|---|---|---|
| `{slug}.svg` | 1200 × 630px | Source/rendu OG SVG |
| `{slug}.4x3.svg` | 1200 × 900px | Card cover (page `/events`) |
| `{slug}.og.jpg` | 1200 × 630px | Image Open Graph/Twitter pour LinkedIn et réseaux sociaux |

## Shop covers (issue #406)

Le même package porte aussi la génération des covers shop via une CLI dédiée.

### CLI shop (`just shop-covers`)

```bash
# Depuis la racine du monorepo
just shop-covers
```

Commande directe:

```bash
cd tools/asset-studio && bun scripts/generate-shop-covers.ts \
  --source ../../apps/web/src/content/shop \
  --requirements ../../_docs/SHOP-MVP-V2-VISUAL-REQUIREMENTS.csv \
  --out ../../apps/web/public/covers/shop
```

Options utiles:
- `--slugs template-crm-notion,ticket-violet`
- `--images-dir ../../apps/web/public/covers/shop-input`
- `--image /absolute/path/to/screenshot.png` (single slug)
- `--dry-run`

### Règles V1
- Presets: `template`, `service`, `ticket`
- `template` requiert une image source (via `--image` ou `--images-dir/<slug>.(png|jpg|jpeg|webp)`)
- Naming de sortie: `apps/web/public/covers/shop/<typology-slug>/<slug>/*.svg`
  (où `<typology-slug>` est normalisé en ASCII, ex: `ticket-declaratif`)
- Variants générés selon la matrice `_docs/SHOP-MVP-V2-VISUAL-REQUIREMENTS.csv`

## Tech Stack

- React + TypeScript + Vite
- Tailwind CSS (UI seulement)
- `bun` pour la CLI de génération
