/**
 * Registre code — composants éditoriaux business / conversion.
 *
 * Ces composants sont conservés vivants et importables explicitement parce
 * qu’ils portent une intention business claire : offre, booking, ressource,
 * marketing doux, CTA ou preuve sociale.
 *
 * Règles :
 * - ne pas exporter ce fichier depuis `article-mdx-components.ts` ;
 * - ne pas mélanger avec `specific-editorial-components.ts` ;
 * - promotion vers la palette core interdite sans décision explicite ;
 * - rationalisation future possible vers un système CTA/card à variants.
 *
 * Source de décision : epic #534, taxonomie #571, audit humain #7650,
 * réconciliation #601 et registre business #612.
 */

export {
  ZenBundleCard,
  SerenityBooking,
  KindnessWall,
  FreebieMagnet,
} from './sources/business/business-cards'

export {
  ContentCooker,
  IdealClientRadar,
  NurtureSequence,
  GratitudeReceipt,
} from './sources/business/marketing-tools'
