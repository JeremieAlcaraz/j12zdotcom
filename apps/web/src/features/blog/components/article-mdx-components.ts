/**
 * Components map MDX — articles blog.
 *
 * Ce fichier est le barrel injecté dans `apps/web/src/pages/blog/[slug].astro` :
 *   import * as BlogComponents from '@/features/blog/components/article-mdx-components'
 *   const components = { ...BlogComponents, ...shortcodes }
 *
 * Tout export ajouté ici devient disponible automatiquement dans les articles MDX.
 * Il doit donc rester strictement limité à la palette core validée.
 *
 * Pour l’inventaire déclaratif, voir `editorial-components-registry.ts`.
 * Pour les composants spécifiques, utiliser `specific-editorial-components.ts`.
 * Pour les composants business/conversion, utiliser `business-editorial-components.ts`.
 * Dans les deux cas : import explicite via une issue dédiée, jamais exposition globale ici.
 */

export * from './core-editorial-components'
