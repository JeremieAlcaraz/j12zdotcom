# Composants éditoriaux blog

Ce dossier sépare trois responsabilités :

- **inventorier** les composants existants ;
- **exporter** les composants selon leur famille ;
- **injecter** uniquement la palette autorisée dans les articles MDX.

## Carte rapide

| Fichier | Rôle | Question à laquelle il répond |
| --- | --- | --- |
| `editorial-components-registry.ts` | Inventaire déclaratif | Quels composants existent, à quoi servent-ils, d'où viennent-ils, et dans quelle famille vivent-ils ? |
| `core-editorial-components.ts` | Palette autorisée par défaut | Quels composants un article publié a-t-il le droit d'utiliser couramment ? |
| `article-mdx-components.ts` | Injection automatique MDX | Quels composants sont passés automatiquement au renderer des articles MDX ? |
| `specific-editorial-components.ts` | Composants contextuels | Quels composants restent vivants/importables, mais ne doivent pas être globaux ? |
| `business-editorial-components.ts` | Composants conversion/business | Quels composants ont une intention CTA, offre, booking, freebie ou preuve sociale ? |

## Frontières

### `editorial-components-registry.ts`

Catalogue lisible et gouvernance humaine.

Il contient des entrées déclaratives :

```ts
{
  component: 'SoftBadge',
  role: 'Badge éditorial doux pour qualifier une notion courte.',
  source: './sources/core/editorial-primitives',
  type: 'core',
}
```

Il ne pilote pas le rendu et ne génère pas les exports.

### `core-editorial-components.ts`

Barrel runtime de la palette core.

Un composant `type: 'core'` dans le registre devrait être exporté ici s'il est disponible par défaut pour les articles.

### `article-mdx-components.ts`

Point d'injection technique utilisé par `apps/web/src/pages/blog/[slug].astro`.

Il doit rester petit et n'exporter que la palette globale autorisée, actuellement :

```ts
export * from './core-editorial-components'
```

Ne pas y exporter `specific-editorial-components.ts` ni `business-editorial-components.ts`.

### `specific-editorial-components.ts`

Composants vivants mais contextuels : utiles ponctuellement, pas assez génériques pour être disponibles partout.

Usage : import explicite dans un article ou une page, avec décision dédiée si exposition publique.

### `business-editorial-components.ts`

Composants orientés conversion : offre, CTA, booking, ressource gratuite, preuve sociale, marketing doux.

Usage : import explicite uniquement. Ils ne doivent pas être injectés globalement dans les articles MDX.

## Règle mentale

- **Registry** = carte / documentation déclarative.
- **Core / specific / business** = contrats d'exports runtime explicites.
- **Article MDX** = injection automatique dans les articles.

Quand un composant est créé, modifié, déplacé ou supprimé, vérifier le registre colocataire et le garder aligné avec les exports concernés.
