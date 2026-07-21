/**
 * Palette éditoriale active — articles MDX blog.
 *
 * Ce fichier contient uniquement les composants validés pour usage courant
 * dans les articles publiés.
 *
 * Rôle : répondre à “qu’est-ce qu’un article publié a le droit d’utiliser
 * par défaut ?”.
 *
 * Règles :
 * - composants sobres et réutilisables ;
 * - documentés dans `_docs/editorial/BLOG-EDITORIAL-COMPONENTS.md` ;
 * - robustes mobile/a11y ou explicitement suivis par une issue dédiée ;
 * - pas de composant business, layout, expérimental ou spécifique sans décision explicite.
 *
 * Le registre déclaratif global vit dans `editorial-components-registry.ts`.
 *
 * Tout export ajouté ici devient disponible automatiquement dans les articles MDX
 * via `article-mdx-components.ts`.
 */

export {
  SoftBadge as ArticleBadge,
  InteractiveHighlight as ArticleHighlight,
  TooltipTerm as ArticleTooltipTerm,
  SoftLinkButton as ArticleLinkButton,
  ContentStrong as ArticleStrong,
  ContentEmphasis as ArticleEmphasis,
  ContentTerm as ArticleTerm,
  ContentHeading as ArticleHeading,
  ContentParagraph as ArticleParagraph,
  ContentText as ArticleText,
} from '@/shared/ui/rich-content'
export { ArticleCopyBlock, ArticleCopySnippet } from './sources/core/editorial-media'
export { default as ArticleDiagram } from './sources/core/article-diagram.astro'
export { default as ArticleEventCard } from './sources/core/article-event-card'
export { default as ArticleRelatedEvents } from './sources/core/article-related-events'
export { default as ArticleRichText } from '@/shared/ui/rich-content/RichText.astro'
export { default as ArticleFAQ } from './sources/core/article-faq.astro'

export {
  ArticleCallout,
  ArticleGrid,
  ArticleQuote,
  ArticleRelatedPosts,
  ArticleTable,
  ArticleVerticalStepper,
  ArticleKeyPoints,
  ArticleDefinition,
} from './sources/core/editorial-blocks'

export { ArticleDivider } from './sources/core/editorial-visuals'
