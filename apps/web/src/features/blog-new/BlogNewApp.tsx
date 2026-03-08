import React, { useState } from 'react'
import {
  SoftBadge,
  InteractiveHighlight,
  AudioSnippet,
  TooltipTerm,
  MoodDivider,
  StatCircle,
  SoftLinkButton,
  BreathingCircle,
  TypewriterText,
  ZenCheckpoint,
} from './components/AtomComponents'
import {
  QuoteCard,
  InfoAccordion,
  ComparisonTable,
  ProductCard,
  KeyTakeawayList,
  NewsletterBox,
  GalleryGrid,
  RelatedPostCard,
  AuthorBio,
  SoftCodeBlock,
  BeforeAfterSlider,
  VerticalStepper,
  MoodSlider,
  SentimentPoll,
  GlassCard,
} from './components/BlockComponents'
import {
  SoftColorPalette,
  FontPlayground,
  SoftSwitch,
  GlassModal,
  SkeletonSoft,
  MagneticButton,
  TiltCard,
  WaveDivider,
  SoundBoard,
  ImageReveal,
  CursorFollower,
  ScrollProgressCircular,
  NotificationToast,
  ConfettiButton,
  AccordionGallery,
  TypingIndicator,
  GentleChart,
  DragDropZone,
  TextTexture,
  FocusTimer,
} from './components/NewInteractiveComponents'
import {
  ConsentSlider,
  NoiseCancelingSwitch,
  DigitalGardenPlant,
  PatternTransformer,
  TimeWellSpentGauge,
} from './components/EthicalComponents'
import {
  NeoMondrian,
  BlendModeStudy,
  EditorialSpread,
  DepthStack,
  RhythmScale,
} from './components/VisualComponents'
import {
  DailyEnergyFlow,
  CourseModulePath,
  DigitalAssetShowcase,
  PodcastMiniPlayer,
  GentlePricingCard,
} from './components/ProductivityComponents'
import {
  ZenBundleCard,
  SerenityBooking,
  FocusPlaylist,
  KindnessWall,
  FreebieMagnet,
  IntentionInput,
  WorkshopCircle,
  TaskBloom,
  TemplateGallery,
  ResourceLibrary,
} from './components/BusinessComponents'
import {
  MoonPhaseTracker,
  AffirmationCard,
  DailyRitualStack,
  TeaBrewTimer,
  VisionBoardGrid,
  JournalPrompt,
  EnergyAligner,
  HabitWatercolor,
  WorkModeToggle,
  BreathingGuide,
} from './components/RitualComponents'
import {
  FoundationBricks,
  ServiceMenuCard,
  BlueprintMap,
  ToolboxTray,
  IncomeStreamFountain,
  ClientPathGame,
  ArchiveDrawer,
  MoodBoardCollage,
  MaintenanceLog,
  KeyRingAccess,
} from './components/ArchitectureComponents'
import {
  MermaidDiagram,
  DecisionCompass,
  ComplexityReducer,
  FeedbackLoopCircle,
  LayeredContextMap,
} from './components/SystemComponents'
import {
  KintsugiCard,
  BambooGrowthChart,
  ErrorReframer,
  ElasticMindset,
  PerspectiveShifter,
} from './components/ResilienceComponents'
import {
  ColorPiano,
  TextureFeeler,
  AromaDiffuser,
  TasteShaper,
  HapticLab,
} from './components/SensoryComponents'
import {
  SlowStartButton,
  RiverFlowKanban,
  BenefitSlider,
  MicroStepLadder,
  DecisionFunnel,
} from './components/MomentumComponents'
import {
  ConceptConstellation,
  SignalTuner,
  LogicGateFlow,
  ZettelkastenDrawer,
  EntropySlider,
} from './components/StructuralComponents'
import {
  DoubleDiamondProcess,
  SwissCheeseModel,
  ImpactEffortPlot,
  MindsetFlipper,
  CommitmentStamp,
} from './components/LearningComponents'
import {
  BrandArchetypeSelector,
  ContentCooker,
  VanityMetricShield,
  OfferLadder,
  IdealClientRadar,
  NurtureSequence,
  SlowSocialPost,
  PartnershipHandshake,
  EthicalSalesChecklist,
  GratitudeReceipt,
} from './components/MarketingComponents'
import {
  SalamiSlicer,
  NoGenerator,
  EisenhowerMatrix,
  Flywheel,
  BrainDump,
  InputOutputScale,
  FiveWhysExcavator,
  ForgettingCurve,
  PromiseJar,
  DecisionTree,
} from './components/ToolboxComponents'
import {
  PomodoroPetals,
  PerspectiveGlass,
  UnsubSwipe,
  ExpectationBalloon,
  EmpathyTranslator,
} from './components/ExtraTools'
import {
  WorryShredder,
  ParetoProgressBar,
  RealityCheckGrid,
  SilencePlayer,
  SocialBattery,
} from './components/MoreTools'
import {
  DigitalComposter,
  SleepWave,
  NotificationSieve,
  UnfollowScale,
  GratitudeSky,
} from './components/EvenMoreTools'
import {
  AttentionBattery,
  FocusBubble,
  DigitalSunset,
  ScrollOdometer,
  MindfulBreathing,
} from './components/EcologyComponents'
import {
  HourglassLoader,
  PatienceButton,
  MemoryFader,
  SlowRevealImage,
  TimeCapsule,
} from './components/TimeComponents'
import {
  ActiveListening,
  DigitalWarmth,
  SharedPresence,
  KindnessRipple,
  EmpathyBridge,
} from './components/ConnectionComponents'
import {
  WabiSabiButton,
  DigitalKintsugi,
  WatercolorTrail,
  DriftingThoughts,
  ImperfectGrid,
} from './components/WabiSabiComponents'
import { ReadingProgressBar, FloatingActionMenu, Footer, Navbar } from './components/Layout'
import { HighlightableArticle } from './components/HighlightCommentSystem'
import ArticleOne from './articles/art-douceur-numerique'
import ArticleTwo from './articles/minimalisme-chaleureux'
import ArticleThree from './articles/design-ethique'
import ArticleFour from './articles/architecture-invisible'
import ArticleFive from './articles/organisation-organique'
import ArticleSix from './articles/ecosysteme-creatif'
import ArticleSeven from './articles/rituels-ancrages'
import ArticleEight from './articles/architecture-sereine'
import ArticleNine from './articles/cartographie-systemes'
import ArticleTen from './articles/resilience-douce'
import ArticleEleven from './articles/synesthesie-digitale'
import ArticleTwelve from './articles/inertie-creative'
import ArticleThirteen from './articles/ingenierie-clarte'
import ArticleFourteen from './articles/modeles-mentaux-doux'
import ArticleFifteen from './articles/boite-outils-cognitive'
import ArticleSixteen from './articles/outils-extra'
import ArticleSeventeen from './articles/ecologie-mentale'
import ArticleEighteen from './articles/hygiene-vitale'
import ArticleNineteen from './articles/ecologie-attention'
import ArticleTwenty from './articles/temps-suspendu'
import ArticleTwentyOne from './articles/connexion-humaine'
import ArticleTwentyTwo from './articles/esthetique-lenteur'
import ArticleTwentyThree from './articles/futur-web-organique'
import ArticleTwentyFour from './articles/magie-imparfait'
import {
  Calendar,
  Clock,
  Feather,
  ArrowRight,
  ShieldCheck,
  LayoutGrid,
  Sparkles,
  Sprout,
  Moon,
  Home,
  Map,
  Anchor,
  Eye,
  BatteryCharging,
  Network,
  BrainCircuit,
  Wrench,
  PackagePlus,
  Leaf,
  Droplets,
  Wind,
} from 'lucide-react'


const SLUG_TO_VIEW: Record<string, string> = {
  'art-douceur-numerique': 'article1',
  'minimalisme-chaleureux': 'article2',
  'design-ethique': 'article3',
  'architecture-invisible': 'article4',
  'organisation-organique': 'article5',
  'ecosysteme-creatif': 'article6',
  'rituels-ancrages': 'article7',
  'architecture-sereine': 'article8',
  'cartographie-systemes': 'article9',
  'resilience-douce': 'article10',
  'synesthesie-digitale': 'article11',
  'inertie-creative': 'article12',
  'ingenierie-clarte': 'article13',
  'modeles-mentaux-doux': 'article14',
  'boite-outils-cognitive': 'article15',
  'outils-extra': 'article16',
  'ecologie-mentale': 'article17',
  'hygiene-vitale': 'article18',
  'ecologie-attention': 'article19',
  'temps-suspendu': 'article20',
  'connexion-humaine': 'article21',
  'esthetique-lenteur': 'article22',
  'futur-web-organique': 'article23',
  'magie-imparfait': 'article24',
}

type AppProps = { initialArticle?: string }

const App: React.FC<AppProps> = ({ initialArticle }) => {
  const initial = initialArticle ? (SLUG_TO_VIEW[initialArticle] ?? 'article1') : 'article1'
  const [currentView, setCurrentView] = useState(initial)

  const renderView = () => {
    switch (currentView) {
      case 'article1':
        return <ArticleOne onReadNext={() => setCurrentView('article2')} />
      case 'article2':
        return <ArticleTwo onReadNext={() => setCurrentView('article3')} />
      case 'article3':
        return <ArticleThree onReadNext={() => setCurrentView('article4')} />
      case 'article4':
        return <ArticleFour onReadNext={() => setCurrentView('article5')} />
      case 'article5':
        return <ArticleFive onReadNext={() => setCurrentView('article6')} />
      case 'article6':
        return <ArticleSix onReadNext={() => setCurrentView('article7')} />
      case 'article7':
        return <ArticleSeven onReadNext={() => setCurrentView('article8')} />
      case 'article8':
        return <ArticleEight onReadNext={() => setCurrentView('article9')} />
      case 'article9':
        return <ArticleNine onReadNext={() => setCurrentView('article10')} />
      case 'article10':
        return <ArticleTen onReadNext={() => setCurrentView('article11')} />
      case 'article11':
        return <ArticleEleven onReadNext={() => setCurrentView('article12')} />
      case 'article12':
        return <ArticleTwelve onReadNext={() => setCurrentView('article13')} />
      case 'article13':
        return <ArticleThirteen onReadNext={() => setCurrentView('article14')} />
      case 'article14':
        return <ArticleFourteen onReadNext={() => setCurrentView('article15')} />
      case 'article15':
        return <ArticleFifteen onReadNext={() => setCurrentView('article16')} />
      case 'article16':
        return <ArticleSixteen onReadNext={() => setCurrentView('article17')} />
      case 'article17':
        return <ArticleSeventeen onReadNext={() => setCurrentView('article18')} />
      case 'article18':
        return <ArticleEighteen onReadNext={() => setCurrentView('article19')} />
      case 'article19':
        return <ArticleNineteen onReadNext={() => setCurrentView('article20')} />
      case 'article20':
        return <ArticleTwenty onReadNext={() => setCurrentView('article21')} />
      case 'article21':
        return <ArticleTwentyOne onReadNext={() => setCurrentView('article22')} />
      case 'article22':
        return <ArticleTwentyTwo onReadNext={() => setCurrentView('article23')} />
      case 'article23':
        return <ArticleTwentyThree onReadNext={() => setCurrentView('article24')} />
      case 'article24':
        return <ArticleTwentyFour onReadNext={() => setCurrentView('article1')} />
      default:
        return <ArticleOne onReadNext={() => setCurrentView('article2')} />
    }
  }

  return (
    <div className="selection:bg-salmon-100 selection:text-salmon-900 min-h-screen bg-white font-sans text-slate-600">
      <ReadingProgressBar />
      <Navbar
        onNavigate={view => {
          setCurrentView(view)
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
        currentView={currentView}
      />

      <main className="mx-auto max-w-7xl px-6 pb-20 pt-32">
        <HighlightableArticle>{renderView()}</HighlightableArticle>
      </main>

      <FloatingActionMenu />
      <Footer />
    </div>
  )
}

export default App

