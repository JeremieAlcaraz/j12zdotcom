/**
 * Registre code — composants éditoriaux spécifiques / domain.
 *
 * Ces composants sont conservés vivants dans le code parce qu’ils ont été aimés
 * ou jugés potentiellement utiles pendant l’audit humain, mais ils ne font pas
 * partie de la palette MDX active.
 *
 * Rôle : répondre à “qu’est-ce qu’on veut garder importable, mais pas proposer
 * automatiquement à tous les articles ?”.
 *
 * Règles :
 * - ne pas exporter ce fichier depuis `article-mdx-components.ts` ;
 * - usage public uniquement via issue dédiée ;
 * - promotion vers `core-editorial-components.ts` seulement après validation.
 *
 * Source de décision : epic #534, taxonomie #571, audit humain #7650.
 */

export {
  FoundationBricks,
  ToolboxTray,
  ArchiveDrawer,
  MaintenanceLog,
} from './sources/specific/architecture-tools'

export {
  AttentionBattery,
  FocusBubble,
  DigitalSunset,
  MindfulBreathing,
} from './sources/specific/attention-tools'

export { NotificationSieve, GratitudeSky } from './sources/specific/attention-tools'
export { DigitalComposter, UnfollowScale } from './sources/specific/filtering-tools'

export { ImpactEffortPlot } from './sources/specific/priority-tools'
export { MindsetFlipper, BenefitSlider } from './sources/specific/learning-tools'

export { MicroStepLadder, DecisionFunnel } from './sources/specific/priority-tools'
export { SilencePlayer, SocialBattery } from './sources/specific/attention-tools'
export { ParetoProgressBar, RealityCheckGrid } from './sources/specific/filtering-tools'

export { DailyEnergyFlow, CourseModulePath } from './sources/specific/productivity-tools'

export {
  ConceptConstellation,
  SignalTuner,
  EntropySlider,
} from './sources/specific/structural-tools'

export { SalamiSlicer, FiveWhysExcavator, DecisionTree } from './sources/specific/cognitive-tools'

export { AuthorBio, BeforeAfterSlider } from './sources/specific/article-extras'
export { AudioSnippet } from './sources/specific/media-widgets'
export { ReactionButton, SentimentPoll } from './sources/specific/feedback-widgets'
