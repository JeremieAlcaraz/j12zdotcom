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

export { ReactionButton, AudioSnippet, TooltipTerm, SoftLinkButton } from './AtomComponents'

export {
  ComparisonTable,
  KeyTakeawayList,
  RelatedPostCard,
  AuthorBio,
  SoftCodeBlock,
  BeforeAfterSlider,
  VerticalStepper,
  SentimentPoll,
  GlassCard,
} from './BlockComponents'

export { WaveDivider } from './NewInteractiveComponents'
export { MermaidDiagram } from './SystemComponents'
export { SlowSocialPost } from './MarketingComponents'
