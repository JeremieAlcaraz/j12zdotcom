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
 * - ne pas exporter ce fichier depuis `mdx-components.ts` ;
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

export { ClientPathGame } from './ArchitectureComponents'

export { FocusPlaylist, IntentionInput } from './BusinessComponents'

export { ActiveListening } from './ConnectionComponents'

export {
  AttentionBattery,
  FocusBubble,
  DigitalSunset,
  MindfulBreathing,
} from './sources/specific/attention-tools'

export { PatternTransformer } from './EthicalComponents'

export { NotificationSieve, GratitudeSky } from './sources/specific/attention-tools'
export { DigitalComposter, UnfollowScale } from './sources/specific/filtering-tools'

export { PomodoroPetals, PerspectiveGlass, UnsubSwipe, ExpectationBalloon } from './ExtraTools'

export { ImpactEffortPlot } from './sources/specific/priority-tools'
export { MindsetFlipper, CommitmentStamp } from './LearningComponents'

export {
  ContentCooker,
  IdealClientRadar,
  NurtureSequence,
  GratitudeReceipt,
} from './MarketingComponents'

export { MicroStepLadder, DecisionFunnel } from './sources/specific/priority-tools'
export { BenefitSlider } from './MomentumComponents'

export { SilencePlayer, SocialBattery } from './sources/specific/attention-tools'
export { ParetoProgressBar, RealityCheckGrid } from './sources/specific/filtering-tools'

export {
  SoftColorPalette,
  MagneticButton,
  SoundBoard,
  ImageReveal,
  CursorFollower,
} from './NewInteractiveComponents'

export { DailyEnergyFlow, CourseModulePath } from './ProductivityComponents'

export {
  DailyRitualStack,
  TeaBrewTimer,
  VisionBoardGrid,
  JournalPrompt,
  HabitWatercolor,
  WorkModeToggle,
} from './RitualComponents'

export { ConceptConstellation, SignalTuner, EntropySlider } from './StructuralComponents'

export { PatienceButton, MemoryFader, SlowRevealImage, TimeCapsule } from './TimeComponents'

export { SalamiSlicer, FiveWhysExcavator, DecisionTree } from './sources/specific/cognitive-tools'
