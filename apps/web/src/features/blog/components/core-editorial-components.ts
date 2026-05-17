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
 * Tout export ajouté ici devient disponible automatiquement dans les articles MDX
 * via `mdx-components.ts`.
 */

export {
  SoftBadge,
  InteractiveHighlight,
  TooltipTerm,
  SoftLinkButton,
} from './sources/core/editorial-primitives'
export { AudioSnippet, SoftCodeBlock } from './sources/core/editorial-media'
export { default as FAQ } from '@/ui/faq/ui/FaqSection.astro'

export {
  ArticleCallout,
  ArticleNextStep,
  ArticleGrid,
  ArticleQuote,
  ComparisonTable,
  KeyTakeawayList,
  RelatedPostCard,
  AuthorBio,
  BeforeAfterSlider,
  VerticalStepper,
  GlassCard,
} from './sources/core/editorial-blocks'

export { ReactionButton, SentimentPoll } from './sources/core/editorial-feedback'
export { MoodDivider, WaveDivider } from './sources/core/editorial-visuals'
