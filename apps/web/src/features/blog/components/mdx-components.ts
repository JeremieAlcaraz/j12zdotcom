/**
 * Components map MDX — articles blog.
 *
 * Ce fichier est injecté dans `apps/web/src/pages/blog/[slug].astro` :
 *   import * as BlogComponents from '@/features/blog/components/mdx-components'
 *   const components = { ...BlogComponents, ...shortcodes }
 *
 * Tout export ajouté ici devient disponible automatiquement dans les articles MDX.
 * Il doit donc rester strictement limité à la palette core validée.
 *
 * Pour les composants spécifiques, utiliser `specific-editorial-components.ts`
 * via une issue dédiée ; ne pas les exposer globalement ici.
 */

export * from './core-editorial-components'
