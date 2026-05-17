# Sources des composants éditoriaux blog

Ce dossier est l’espace cible pour les **implémentations actives** des composants éditoriaux blog.

Il ne remplace pas les registres d’exposition ni l’inventaire déclaratif :

- `../editorial-components-registry.ts` reste la matrice lisible des composants vivants (`component`, `role`, `source`, `type`) ;
- `../article-mdx-components.ts` reste le contrat technique injecté dans les articles MDX ;
- `../core-editorial-components.ts` reste la palette exposée par défaut ;
- `../specific-editorial-components.ts` reste le registre code des composants vivants mais non globaux ;
- `../business-editorial-components.ts` reste le registre code des composants business/conversion vivants mais non globaux.

## Structure visée

```txt
sources/
  core/
  specific/
  business/
```

Il n’y a volontairement **pas** de dossier `legacy/` ici.

Tout ce qui est legacy, prototype, remove candidate ou needs investigation doit aller dans `_archive/components/` plutôt que rester dans le runtime applicatif.

## Rôle de chaque espace

### `core/`

Implémentations des composants vraiment actifs dans la palette éditoriale.

Ces composants sont candidats à être exposés par `../core-editorial-components.ts`, et donc disponibles automatiquement dans les articles MDX via `../article-mdx-components.ts`.

Fichiers actuels :

```txt
core/editorial-primitives.tsx
core/editorial-blocks.tsx
core/editorial-media.tsx
core/editorial-visuals.tsx
core/article-diagram.astro
```

Critères : usage éditorial fréquent, composant sobre et réutilisable, robuste mobile/a11y, pas business, pas prototype, pas layout, pas expérimental.

### `specific/`

Composants vivants, assumés, mais pas globaux.

Fichiers actuels :

```txt
specific/architecture-tools.tsx
specific/attention-tools.tsx
specific/cognitive-tools.tsx
specific/filtering-tools.tsx
specific/structural-tools.tsx
specific/productivity-tools.tsx
specific/learning-tools.tsx
specific/priority-tools.tsx
specific/article-extras.tsx
specific/media-widgets.tsx
specific/feedback-widgets.tsx
```

Ils ne sont pas disponibles automatiquement dans les articles MDX. Ils peuvent être utilisés ponctuellement via import explicite ou promus plus tard vers `core/` avec une issue dédiée.

Critères : composant apprécié ou utile, usage éditorial réel mais contextuel, pas assez générique pour la palette core, pas un composant à supprimer ni un prototype archivé.

### `business/`

Composants vivants orientés CTA/conversion, en attente d’un futur système unifié.

Fichiers actuels :

```txt
business/business-cards.tsx
business/marketing-tools.tsx
```

Exemples de familles :

- card produit ;
- event CTA ;
- freebie ;
- pricing ;
- booking ;
- resource/library ;
- social proof.

Critères : composant encore utile au runtime, intention business claire, potentiel de rationalisation future vers un composant générique à variants.

## Exposition technique

Les sources core peuvent être de deux types :

- `.tsx` : composants React exportables par `../core-editorial-components.ts`, donc disponibles automatiquement dans les articles MDX via `../article-mdx-components.ts` ;
- `.astro` : composants éditoriaux core exportables par `../core-editorial-components.ts` quand Astro est le meilleur runtime ou qu’aucun JavaScript client n’est nécessaire.

`core/article-diagram.astro` rend des images de diagrammes statiques via `src` : SVG/PNG/WebP Mermaid déjà générés ailleurs, sans rendu Mermaid runtime. Les SVG Mermaid générés par le workflow `just mermaid*` utilisent le thème statique j12z `apps/web/scripts/mermaid-j12z-theme.json` pour rester cohérents avec les thèmes blog.

## Règle de décision

- composant vraiment actif dans la palette éditoriale → `core/` ;
- composant vivant, assumé, mais non global → `specific/` ;
- composant vivant orienté CTA/conversion → `business/` ;
- composant retiré, prototype, legacy ou non décidé → `_archive/components/`.

## Registre business

`../business-editorial-components.ts` expose explicitement les composants de `business/` pour les usages business/conversion ponctuels.

Il ne doit pas être exporté par `../article-mdx-components.ts` : les articles MDX ne reçoivent automatiquement que la palette core. Les composants business restent à import explicite et doivent garder une intention claire : offre, booking, ressource, marketing doux, CTA ou preuve sociale.
