import React, { Component, createElement, useEffect, useMemo, useState } from 'react'
import * as ArchitectureComponents from './ArchitectureComponents'
import * as AtomComponents from './AtomComponents'
import * as BlockComponents from './BlockComponents'
import * as BusinessComponents from './BusinessComponents'
import * as ConnectionComponents from './ConnectionComponents'
import * as EcologyComponents from './EcologyComponents'
import * as EthicalComponents from './EthicalComponents'
import * as EvenMoreTools from './EvenMoreTools'
import * as ExtraTools from './ExtraTools'
import * as HighlightCommentSystem from './HighlightCommentSystem'
import * as Layout from './Layout'
import * as LearningComponents from './LearningComponents'
import * as MarketingComponents from './MarketingComponents'
import * as MomentumComponents from './MomentumComponents'
import * as MoreTools from './MoreTools'
import * as NewInteractiveComponents from './NewInteractiveComponents'
import * as ProductivityComponents from './ProductivityComponents'
import * as ResilienceComponents from './ResilienceComponents'
import * as RitualComponents from './RitualComponents'
import * as SensoryComponents from './SensoryComponents'
import * as StructuralComponents from './StructuralComponents'
import * as SystemComponents from './SystemComponents'
import * as TimeComponents from './TimeComponents'
import * as ToolboxComponents from './ToolboxComponents'
import * as VisualComponents from './VisualComponents'
import * as WabiSabiComponents from './WabiSabiComponents'

type ComponentStatus = 'global' | 'legacy/demo'
type Recommendation = 'keep' | 'refactor' | 'merge' | 'archive' | 'remove' | 'inspect'
type HumanDecision = 'keep' | 'remove' | 'unsure'

interface ComponentFeedback {
  decision?: HumanDecision
  note: string
  updatedAt?: string
}

interface AuditEntry {
  name: string
  source: string
  status: ComponentStatus
  component?: React.ComponentType<any>
  props?: Record<string, unknown>
  children?: React.ReactNode
  skipPreview?: string
  recommendation: Recommendation
  bullets: [string, string, string]
  paragraph: string
}

const STORAGE_KEY = 'j12z.blogComponentsAudit.feedback.v1'

const image =
  'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&w=900&q=80'

function entryKey(entry: Pick<AuditEntry, 'source' | 'name'>) {
  return `${entry.source}::${entry.name}`
}

const humanDecisionLabels: Record<HumanDecision, string> = {
  keep: 'Garder',
  remove: 'Supprimer',
  unsure: 'Je ne sais pas encore',
}

const humanDecisionClasses: Record<HumanDecision, string> = {
  keep: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  remove: 'border-red-200 bg-red-50 text-red-900',
  unsure: 'border-violet-200 bg-violet-50 text-violet-900',
}

const commonProps: Record<string, Record<string, unknown>> = {
  SoftBadge: { children: 'Badge doux', color: 'salmon' },
  InteractiveHighlight: { children: 'concept important', tooltip: 'Définition courte du concept.' },
  AudioSnippet: { title: 'Respiration guidée', duration: '01:24' },
  TooltipTerm: { term: 'charge mentale', definition: 'Ce qui occupe l’esprit en arrière-plan.' },
  StatCircle: { value: '83', label: 'composants' },
  SoftLinkButton: { href: '#', children: 'Lire la suite' },
  QuoteCard: {
    text: 'Un composant éditorial doit clarifier, pas décorer par défaut.',
    author: 'Audit blog',
  },
  InfoAccordion: {
    title: 'Pourquoi ce composant ?',
    content: 'Pour masquer un détail sans casser le fil de lecture.',
  },
  ComparisonTable: {
    rows: [
      { feature: 'Lecture', oldWay: 'Dense', newWay: 'Respirante' },
      { feature: 'Mobile', oldWay: 'Fragile', newWay: 'À sécuriser' },
    ],
  },
  ProductCard: {
    name: 'Ticket Violet',
    description: 'Une carte produit mockée pour l’audit.',
    price: '12 €',
    image,
  },
  ProductCardCta: {
    name: 'Ticket Violet',
    description: 'Une carte produit mockée pour l’audit.',
    price: '12 €',
    image,
  },
  KeyTakeawayList: {
    points: ['Clarifier le rôle', 'Tester le mobile', 'Décider garder ou archiver'],
  },
  GalleryGrid: { images: [image, image, image, image] },
  RelatedPostCard: { title: 'Article lié', category: 'Blog', image },
  SoftCodeBlock: { code: 'const clarity = "douce"\nconsole.log(clarity)', language: 'ts' },
  BeforeAfterSlider: { beforeImg: image, afterImg: image },
  VerticalStepper: {
    steps: [
      { title: 'Inventorier', desc: 'Lister le composant et ses usages.' },
      { title: 'Observer', desc: 'Le rendre en contexte contrôlé.' },
      { title: 'Décider', desc: 'Garder, refactorer ou archiver.' },
    ],
  },
  EventCardCta: {
    title: 'Atelier Notion',
    date: '12 juin',
    location: 'En ligne',
    duration: '1h30',
    ctaLabel: 'Voir l’event',
    ctaHref: '#',
  },
  GlassCard: { word: 'Love Coins', def: 'Monnaie d’engagement utilisée pour obtenir des tickets.' },
  MagneticButton: { text: 'Bouton magnétique' },
  TextTexture: { text: 'Texture douce' },
  SlowStartButton: { label: 'Commencer doucement' },
  MermaidDiagram: {
    title: 'Flux éditorial',
    chart: 'flowchart LR\nA[Inventaire] --> B[Audit]\nB --> C[Palette validée]',
  },
  HighlightableArticle: {
    children: <p>Surlignez ce texte mocké pour tester l’expérience de commentaire contextuel.</p>,
  },
  CommentSection: {
    comments: [
      {
        id: '1',
        quote: 'texte mocké',
        text: 'Un commentaire de démonstration.',
        yPosition: 80,
        author: 'Audit',
        date: 'Aujourd’hui',
        avatar: image,
      },
    ],
  },
  Navbar: { currentView: 'article1', onNavigate: () => undefined },
}

const skipPreviewByName: Record<string, string> = {
  ReadingProgressBar: 'Composant fixed global : il modifierait la page d’audit entière.',
  FloatingActionMenu:
    'Composant fixed global : à auditer dans le layout article, pas dans une card.',
  Navbar:
    'Navigation fixed globale : représentée par ses props, mais preview désactivée pour ne pas polluer la page.',
  Footer:
    'Footer d’infrastructure : preview désactivée ici pour éviter un faux contexte de page complète.',
}

const preferredKeep = new Set([
  'MoodDivider',
  'WaveDivider',
  'ZenCheckpoint',
  'QuoteCard',
  'KeyTakeawayList',
  'GlassCard',
  'TooltipTerm',
  'SoftBadge',
  'SoftLinkButton',
  'MermaidDiagram',
  'FeedbackLoopCircle',
  'GentleChart',
  'DecisionTree',
  'EisenhowerMatrix',
  'FiveWhysExcavator',
  'BrainDump',
  'ErrorReframer',
  'MindsetFlipper',
  'ComparisonTable',
  'VerticalStepper',
  'InfoAccordion',
  'BeforeAfterSlider',
  'WorryShredder',
  'DriftingThoughts',
  'KintsugiCard',
])

function classify(name: string, status: ComponentStatus): Recommendation {
  if (skipPreviewByName[name]) return 'inspect'
  if (preferredKeep.has(name)) return 'keep'
  if (status === 'legacy/demo') return 'archive'
  if (
    name.includes('Cta') ||
    ['ProductCard', 'NewsletterBox', 'AuthorBio', 'SoftCodeBlock'].includes(name)
  )
    return 'refactor'
  if (['InteractiveHighlight', 'MoodSlider', 'DecisionFunnel', 'MicroStepLadder'].includes(name))
    return 'merge'
  return 'inspect'
}

function bulletsFor(
  entry: Pick<AuditEntry, 'name' | 'status' | 'source' | 'recommendation'>
): [string, string, string] {
  const utility =
    entry.recommendation === 'keep'
      ? 'Utilité éditoriale probable : clarifie ou structure réellement la lecture.'
      : entry.status === 'legacy/demo'
        ? 'Utilité à revalider : composant surtout présent dans les démos ou hors palette globale.'
        : 'Utilité possible, mais le rôle éditorial doit être confirmé visuellement.'
  const limit = ['refactor', 'merge', 'archive'].includes(entry.recommendation)
    ? 'Limite principale : risque de doublon, props trop hardcodées ou usage trop spécifique.'
    : 'Limite principale : à vérifier en responsive, accessibilité clavier et contenu réel.'
  const risk =
    entry.status === 'global'
      ? 'Risque : disponible aujourd’hui dans les articles MDX, donc à encadrer avant usage public.'
      : 'Risque : import direct possible depuis les démos, mais usage public non recommandé sans validation.'
  return [utility, limit, risk]
}

function paragraphFor(entry: Pick<AuditEntry, 'name' | 'status' | 'recommendation'>): string {
  const action = {
    keep: 'Garder dans la palette candidate si le rendu mobile confirme sa robustesse.',
    refactor:
      'Refactorer avant validation : le composant semble utile, mais doit recevoir de vraies props, un comportement réel ou moins de contenu hardcodé.',
    merge: 'Fusionner ou remplacer par un composant voisin pour réduire la surface de maintenance.',
    archive:
      'Archiver par défaut si aucun article publié ne justifie son maintien dans la palette éditoriale.',
    remove: 'Supprimer seulement après vérification d’absence d’usage et validation produit.',
    inspect: 'Inspecter manuellement dans cette page avant décision finale.',
  }[entry.recommendation]
  return `${action} Ce jugement est volontairement provisoire : la décision finale doit être prise après revue visuelle, responsive et éditoriale.`
}

const rawEntries = [
  {
    name: 'FoundationBricks',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.FoundationBricks,
  },
  {
    name: 'ServiceMenuCard',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.ServiceMenuCard,
  },
  {
    name: 'BlueprintMap',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.BlueprintMap,
  },
  {
    name: 'ToolboxTray',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.ToolboxTray,
  },
  {
    name: 'IncomeStreamFountain',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.IncomeStreamFountain,
  },
  {
    name: 'ClientPathGame',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.ClientPathGame,
  },
  {
    name: 'ArchiveDrawer',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.ArchiveDrawer,
  },
  {
    name: 'MoodBoardCollage',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.MoodBoardCollage,
  },
  {
    name: 'MaintenanceLog',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.MaintenanceLog,
  },
  {
    name: 'KeyRingAccess',
    source: 'ArchitectureComponents.tsx',
    status: 'legacy/demo' as const,
    component: ArchitectureComponents.KeyRingAccess,
  },
  {
    name: 'SoftBadge',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.SoftBadge,
  },
  {
    name: 'InteractiveHighlight',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.InteractiveHighlight,
  },
  {
    name: 'ReactionButton',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.ReactionButton,
  },
  {
    name: 'AudioSnippet',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.AudioSnippet,
  },
  {
    name: 'TooltipTerm',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.TooltipTerm,
  },
  {
    name: 'MoodDivider',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.MoodDivider,
  },
  {
    name: 'StatCircle',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.StatCircle,
  },
  {
    name: 'SoftLinkButton',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.SoftLinkButton,
  },
  {
    name: 'BreathingCircle',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.BreathingCircle,
  },
  {
    name: 'TypewriterText',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.TypewriterText,
  },
  {
    name: 'ZenCheckpoint',
    source: 'AtomComponents.tsx',
    status: 'global' as const,
    component: AtomComponents.ZenCheckpoint,
  },
  {
    name: 'QuoteCard',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.QuoteCard,
  },
  {
    name: 'InfoAccordion',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.InfoAccordion,
  },
  {
    name: 'ComparisonTable',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.ComparisonTable,
  },
  {
    name: 'ProductCard',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.ProductCard,
  },
  {
    name: 'KeyTakeawayList',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.KeyTakeawayList,
  },
  {
    name: 'NewsletterBox',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.NewsletterBox,
  },
  {
    name: 'GalleryGrid',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.GalleryGrid,
  },
  {
    name: 'RelatedPostCard',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.RelatedPostCard,
  },
  {
    name: 'AuthorBio',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.AuthorBio,
  },
  {
    name: 'SoftCodeBlock',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.SoftCodeBlock,
  },
  {
    name: 'BeforeAfterSlider',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.BeforeAfterSlider,
  },
  {
    name: 'VerticalStepper',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.VerticalStepper,
  },
  {
    name: 'MoodSlider',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.MoodSlider,
  },
  {
    name: 'SentimentPoll',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.SentimentPoll,
  },
  {
    name: 'NewsletterBoxCta',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.NewsletterBoxCta,
  },
  {
    name: 'ProductCardCta',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.ProductCardCta,
  },
  {
    name: 'EventCardCta',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.EventCardCta,
  },
  {
    name: 'GlassCard',
    source: 'BlockComponents.tsx',
    status: 'global' as const,
    component: BlockComponents.GlassCard,
  },
  {
    name: 'ZenBundleCard',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.ZenBundleCard,
  },
  {
    name: 'SerenityBooking',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.SerenityBooking,
  },
  {
    name: 'FocusPlaylist',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.FocusPlaylist,
  },
  {
    name: 'KindnessWall',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.KindnessWall,
  },
  {
    name: 'FreebieMagnet',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.FreebieMagnet,
  },
  {
    name: 'IntentionInput',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.IntentionInput,
  },
  {
    name: 'WorkshopCircle',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.WorkshopCircle,
  },
  {
    name: 'TaskBloom',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.TaskBloom,
  },
  {
    name: 'TemplateGallery',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.TemplateGallery,
  },
  {
    name: 'ResourceLibrary',
    source: 'BusinessComponents.tsx',
    status: 'legacy/demo' as const,
    component: BusinessComponents.ResourceLibrary,
  },
  {
    name: 'ActiveListening',
    source: 'ConnectionComponents.tsx',
    status: 'legacy/demo' as const,
    component: ConnectionComponents.ActiveListening,
  },
  {
    name: 'DigitalWarmth',
    source: 'ConnectionComponents.tsx',
    status: 'legacy/demo' as const,
    component: ConnectionComponents.DigitalWarmth,
  },
  {
    name: 'SharedPresence',
    source: 'ConnectionComponents.tsx',
    status: 'legacy/demo' as const,
    component: ConnectionComponents.SharedPresence,
  },
  {
    name: 'KindnessRipple',
    source: 'ConnectionComponents.tsx',
    status: 'legacy/demo' as const,
    component: ConnectionComponents.KindnessRipple,
  },
  {
    name: 'EmpathyBridge',
    source: 'ConnectionComponents.tsx',
    status: 'legacy/demo' as const,
    component: ConnectionComponents.EmpathyBridge,
  },
  {
    name: 'AttentionBattery',
    source: 'EcologyComponents.tsx',
    status: 'legacy/demo' as const,
    component: EcologyComponents.AttentionBattery,
  },
  {
    name: 'FocusBubble',
    source: 'EcologyComponents.tsx',
    status: 'legacy/demo' as const,
    component: EcologyComponents.FocusBubble,
  },
  {
    name: 'DigitalSunset',
    source: 'EcologyComponents.tsx',
    status: 'legacy/demo' as const,
    component: EcologyComponents.DigitalSunset,
  },
  {
    name: 'ScrollOdometer',
    source: 'EcologyComponents.tsx',
    status: 'legacy/demo' as const,
    component: EcologyComponents.ScrollOdometer,
  },
  {
    name: 'MindfulBreathing',
    source: 'EcologyComponents.tsx',
    status: 'legacy/demo' as const,
    component: EcologyComponents.MindfulBreathing,
  },
  {
    name: 'ConsentSlider',
    source: 'EthicalComponents.tsx',
    status: 'legacy/demo' as const,
    component: EthicalComponents.ConsentSlider,
  },
  {
    name: 'NoiseCancelingSwitch',
    source: 'EthicalComponents.tsx',
    status: 'legacy/demo' as const,
    component: EthicalComponents.NoiseCancelingSwitch,
  },
  {
    name: 'DigitalGardenPlant',
    source: 'EthicalComponents.tsx',
    status: 'legacy/demo' as const,
    component: EthicalComponents.DigitalGardenPlant,
  },
  {
    name: 'PatternTransformer',
    source: 'EthicalComponents.tsx',
    status: 'legacy/demo' as const,
    component: EthicalComponents.PatternTransformer,
  },
  {
    name: 'TimeWellSpentGauge',
    source: 'EthicalComponents.tsx',
    status: 'legacy/demo' as const,
    component: EthicalComponents.TimeWellSpentGauge,
  },
  {
    name: 'DigitalComposter',
    source: 'EvenMoreTools.tsx',
    status: 'legacy/demo' as const,
    component: EvenMoreTools.DigitalComposter,
  },
  {
    name: 'SleepWave',
    source: 'EvenMoreTools.tsx',
    status: 'legacy/demo' as const,
    component: EvenMoreTools.SleepWave,
  },
  {
    name: 'NotificationSieve',
    source: 'EvenMoreTools.tsx',
    status: 'legacy/demo' as const,
    component: EvenMoreTools.NotificationSieve,
  },
  {
    name: 'UnfollowScale',
    source: 'EvenMoreTools.tsx',
    status: 'legacy/demo' as const,
    component: EvenMoreTools.UnfollowScale,
  },
  {
    name: 'GratitudeSky',
    source: 'EvenMoreTools.tsx',
    status: 'legacy/demo' as const,
    component: EvenMoreTools.GratitudeSky,
  },
  {
    name: 'PomodoroPetals',
    source: 'ExtraTools.tsx',
    status: 'legacy/demo' as const,
    component: ExtraTools.PomodoroPetals,
  },
  {
    name: 'PerspectiveGlass',
    source: 'ExtraTools.tsx',
    status: 'legacy/demo' as const,
    component: ExtraTools.PerspectiveGlass,
  },
  {
    name: 'UnsubSwipe',
    source: 'ExtraTools.tsx',
    status: 'legacy/demo' as const,
    component: ExtraTools.UnsubSwipe,
  },
  {
    name: 'ExpectationBalloon',
    source: 'ExtraTools.tsx',
    status: 'legacy/demo' as const,
    component: ExtraTools.ExpectationBalloon,
  },
  {
    name: 'EmpathyTranslator',
    source: 'ExtraTools.tsx',
    status: 'legacy/demo' as const,
    component: ExtraTools.EmpathyTranslator,
  },
  {
    name: 'HighlightableArticle',
    source: 'HighlightCommentSystem.tsx',
    status: 'legacy/demo' as const,
    component: HighlightCommentSystem.HighlightableArticle,
  },
  {
    name: 'CommentSection',
    source: 'HighlightCommentSystem.tsx',
    status: 'legacy/demo' as const,
    component: HighlightCommentSystem.CommentSection,
  },
  {
    name: 'ReadingProgressBar',
    source: 'Layout.tsx',
    status: 'global' as const,
    component: Layout.ReadingProgressBar,
  },
  {
    name: 'FloatingActionMenu',
    source: 'Layout.tsx',
    status: 'global' as const,
    component: Layout.FloatingActionMenu,
  },
  { name: 'Footer', source: 'Layout.tsx', status: 'global' as const, component: Layout.Footer },
  { name: 'Navbar', source: 'Layout.tsx', status: 'global' as const, component: Layout.Navbar },
  {
    name: 'DoubleDiamondProcess',
    source: 'LearningComponents.tsx',
    status: 'legacy/demo' as const,
    component: LearningComponents.DoubleDiamondProcess,
  },
  {
    name: 'SwissCheeseModel',
    source: 'LearningComponents.tsx',
    status: 'legacy/demo' as const,
    component: LearningComponents.SwissCheeseModel,
  },
  {
    name: 'ImpactEffortPlot',
    source: 'LearningComponents.tsx',
    status: 'legacy/demo' as const,
    component: LearningComponents.ImpactEffortPlot,
  },
  {
    name: 'MindsetFlipper',
    source: 'LearningComponents.tsx',
    status: 'legacy/demo' as const,
    component: LearningComponents.MindsetFlipper,
  },
  {
    name: 'CommitmentStamp',
    source: 'LearningComponents.tsx',
    status: 'legacy/demo' as const,
    component: LearningComponents.CommitmentStamp,
  },
  {
    name: 'BrandArchetypeSelector',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.BrandArchetypeSelector,
  },
  {
    name: 'ContentCooker',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.ContentCooker,
  },
  {
    name: 'VanityMetricShield',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.VanityMetricShield,
  },
  {
    name: 'OfferLadder',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.OfferLadder,
  },
  {
    name: 'IdealClientRadar',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.IdealClientRadar,
  },
  {
    name: 'NurtureSequence',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.NurtureSequence,
  },
  {
    name: 'SlowSocialPost',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.SlowSocialPost,
  },
  {
    name: 'PartnershipHandshake',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.PartnershipHandshake,
  },
  {
    name: 'EthicalSalesChecklist',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.EthicalSalesChecklist,
  },
  {
    name: 'GratitudeReceipt',
    source: 'MarketingComponents.tsx',
    status: 'legacy/demo' as const,
    component: MarketingComponents.GratitudeReceipt,
  },
  {
    name: 'SlowStartButton',
    source: 'MomentumComponents.tsx',
    status: 'global' as const,
    component: MomentumComponents.SlowStartButton,
  },
  {
    name: 'RiverFlowKanban',
    source: 'MomentumComponents.tsx',
    status: 'global' as const,
    component: MomentumComponents.RiverFlowKanban,
  },
  {
    name: 'BenefitSlider',
    source: 'MomentumComponents.tsx',
    status: 'global' as const,
    component: MomentumComponents.BenefitSlider,
  },
  {
    name: 'MicroStepLadder',
    source: 'MomentumComponents.tsx',
    status: 'global' as const,
    component: MomentumComponents.MicroStepLadder,
  },
  {
    name: 'DecisionFunnel',
    source: 'MomentumComponents.tsx',
    status: 'global' as const,
    component: MomentumComponents.DecisionFunnel,
  },
  {
    name: 'WorryShredder',
    source: 'MoreTools.tsx',
    status: 'legacy/demo' as const,
    component: MoreTools.WorryShredder,
  },
  {
    name: 'ParetoProgressBar',
    source: 'MoreTools.tsx',
    status: 'legacy/demo' as const,
    component: MoreTools.ParetoProgressBar,
  },
  {
    name: 'RealityCheckGrid',
    source: 'MoreTools.tsx',
    status: 'legacy/demo' as const,
    component: MoreTools.RealityCheckGrid,
  },
  {
    name: 'SilencePlayer',
    source: 'MoreTools.tsx',
    status: 'legacy/demo' as const,
    component: MoreTools.SilencePlayer,
  },
  {
    name: 'SocialBattery',
    source: 'MoreTools.tsx',
    status: 'legacy/demo' as const,
    component: MoreTools.SocialBattery,
  },
  {
    name: 'SoftColorPalette',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.SoftColorPalette,
  },
  {
    name: 'FontPlayground',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.FontPlayground,
  },
  {
    name: 'SoftSwitch',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.SoftSwitch,
  },
  {
    name: 'GlassModal',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.GlassModal,
  },
  {
    name: 'SkeletonSoft',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.SkeletonSoft,
  },
  {
    name: 'MagneticButton',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.MagneticButton,
  },
  {
    name: 'TiltCard',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.TiltCard,
  },
  {
    name: 'WaveDivider',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.WaveDivider,
  },
  {
    name: 'SoundBoard',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.SoundBoard,
  },
  {
    name: 'ImageReveal',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.ImageReveal,
  },
  {
    name: 'CursorFollower',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.CursorFollower,
  },
  {
    name: 'ScrollProgressCircular',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.ScrollProgressCircular,
  },
  {
    name: 'NotificationToast',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.NotificationToast,
  },
  {
    name: 'ConfettiButton',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.ConfettiButton,
  },
  {
    name: 'AccordionGallery',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.AccordionGallery,
  },
  {
    name: 'TypingIndicator',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.TypingIndicator,
  },
  {
    name: 'GentleChart',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.GentleChart,
  },
  {
    name: 'DragDropZone',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.DragDropZone,
  },
  {
    name: 'TextTexture',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.TextTexture,
  },
  {
    name: 'FocusTimer',
    source: 'NewInteractiveComponents.tsx',
    status: 'global' as const,
    component: NewInteractiveComponents.FocusTimer,
  },
  {
    name: 'DailyEnergyFlow',
    source: 'ProductivityComponents.tsx',
    status: 'legacy/demo' as const,
    component: ProductivityComponents.DailyEnergyFlow,
  },
  {
    name: 'CourseModulePath',
    source: 'ProductivityComponents.tsx',
    status: 'legacy/demo' as const,
    component: ProductivityComponents.CourseModulePath,
  },
  {
    name: 'DigitalAssetShowcase',
    source: 'ProductivityComponents.tsx',
    status: 'legacy/demo' as const,
    component: ProductivityComponents.DigitalAssetShowcase,
  },
  {
    name: 'PodcastMiniPlayer',
    source: 'ProductivityComponents.tsx',
    status: 'legacy/demo' as const,
    component: ProductivityComponents.PodcastMiniPlayer,
  },
  {
    name: 'GentlePricingCard',
    source: 'ProductivityComponents.tsx',
    status: 'legacy/demo' as const,
    component: ProductivityComponents.GentlePricingCard,
  },
  {
    name: 'KintsugiCard',
    source: 'ResilienceComponents.tsx',
    status: 'global' as const,
    component: ResilienceComponents.KintsugiCard,
  },
  {
    name: 'BambooGrowthChart',
    source: 'ResilienceComponents.tsx',
    status: 'global' as const,
    component: ResilienceComponents.BambooGrowthChart,
  },
  {
    name: 'ErrorReframer',
    source: 'ResilienceComponents.tsx',
    status: 'global' as const,
    component: ResilienceComponents.ErrorReframer,
  },
  {
    name: 'ElasticMindset',
    source: 'ResilienceComponents.tsx',
    status: 'global' as const,
    component: ResilienceComponents.ElasticMindset,
  },
  {
    name: 'PerspectiveShifter',
    source: 'ResilienceComponents.tsx',
    status: 'global' as const,
    component: ResilienceComponents.PerspectiveShifter,
  },
  {
    name: 'MoonPhaseTracker',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.MoonPhaseTracker,
  },
  {
    name: 'AffirmationCard',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.AffirmationCard,
  },
  {
    name: 'DailyRitualStack',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.DailyRitualStack,
  },
  {
    name: 'TeaBrewTimer',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.TeaBrewTimer,
  },
  {
    name: 'VisionBoardGrid',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.VisionBoardGrid,
  },
  {
    name: 'JournalPrompt',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.JournalPrompt,
  },
  {
    name: 'EnergyAligner',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.EnergyAligner,
  },
  {
    name: 'HabitWatercolor',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.HabitWatercolor,
  },
  {
    name: 'WorkModeToggle',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.WorkModeToggle,
  },
  {
    name: 'BreathingGuide',
    source: 'RitualComponents.tsx',
    status: 'legacy/demo' as const,
    component: RitualComponents.BreathingGuide,
  },
  {
    name: 'ColorPiano',
    source: 'SensoryComponents.tsx',
    status: 'legacy/demo' as const,
    component: SensoryComponents.ColorPiano,
  },
  {
    name: 'TextureFeeler',
    source: 'SensoryComponents.tsx',
    status: 'legacy/demo' as const,
    component: SensoryComponents.TextureFeeler,
  },
  {
    name: 'AromaDiffuser',
    source: 'SensoryComponents.tsx',
    status: 'legacy/demo' as const,
    component: SensoryComponents.AromaDiffuser,
  },
  {
    name: 'TasteShaper',
    source: 'SensoryComponents.tsx',
    status: 'legacy/demo' as const,
    component: SensoryComponents.TasteShaper,
  },
  {
    name: 'HapticLab',
    source: 'SensoryComponents.tsx',
    status: 'legacy/demo' as const,
    component: SensoryComponents.HapticLab,
  },
  {
    name: 'ConceptConstellation',
    source: 'StructuralComponents.tsx',
    status: 'legacy/demo' as const,
    component: StructuralComponents.ConceptConstellation,
  },
  {
    name: 'SignalTuner',
    source: 'StructuralComponents.tsx',
    status: 'legacy/demo' as const,
    component: StructuralComponents.SignalTuner,
  },
  {
    name: 'LogicGateFlow',
    source: 'StructuralComponents.tsx',
    status: 'legacy/demo' as const,
    component: StructuralComponents.LogicGateFlow,
  },
  {
    name: 'ZettelkastenDrawer',
    source: 'StructuralComponents.tsx',
    status: 'legacy/demo' as const,
    component: StructuralComponents.ZettelkastenDrawer,
  },
  {
    name: 'EntropySlider',
    source: 'StructuralComponents.tsx',
    status: 'legacy/demo' as const,
    component: StructuralComponents.EntropySlider,
  },
  {
    name: 'MermaidDiagram',
    source: 'SystemComponents.tsx',
    status: 'global' as const,
    component: SystemComponents.MermaidDiagram,
  },
  {
    name: 'DecisionCompass',
    source: 'SystemComponents.tsx',
    status: 'global' as const,
    component: SystemComponents.DecisionCompass,
  },
  {
    name: 'ComplexityReducer',
    source: 'SystemComponents.tsx',
    status: 'global' as const,
    component: SystemComponents.ComplexityReducer,
  },
  {
    name: 'FeedbackLoopCircle',
    source: 'SystemComponents.tsx',
    status: 'global' as const,
    component: SystemComponents.FeedbackLoopCircle,
  },
  {
    name: 'LayeredContextMap',
    source: 'SystemComponents.tsx',
    status: 'global' as const,
    component: SystemComponents.LayeredContextMap,
  },
  {
    name: 'HourglassLoader',
    source: 'TimeComponents.tsx',
    status: 'legacy/demo' as const,
    component: TimeComponents.HourglassLoader,
  },
  {
    name: 'PatienceButton',
    source: 'TimeComponents.tsx',
    status: 'legacy/demo' as const,
    component: TimeComponents.PatienceButton,
  },
  {
    name: 'MemoryFader',
    source: 'TimeComponents.tsx',
    status: 'legacy/demo' as const,
    component: TimeComponents.MemoryFader,
  },
  {
    name: 'SlowRevealImage',
    source: 'TimeComponents.tsx',
    status: 'legacy/demo' as const,
    component: TimeComponents.SlowRevealImage,
  },
  {
    name: 'TimeCapsule',
    source: 'TimeComponents.tsx',
    status: 'legacy/demo' as const,
    component: TimeComponents.TimeCapsule,
  },
  {
    name: 'SalamiSlicer',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.SalamiSlicer,
  },
  {
    name: 'NoGenerator',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.NoGenerator,
  },
  {
    name: 'EisenhowerMatrix',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.EisenhowerMatrix,
  },
  {
    name: 'Flywheel',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.Flywheel,
  },
  {
    name: 'BrainDump',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.BrainDump,
  },
  {
    name: 'InputOutputScale',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.InputOutputScale,
  },
  {
    name: 'FiveWhysExcavator',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.FiveWhysExcavator,
  },
  {
    name: 'ForgettingCurve',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.ForgettingCurve,
  },
  {
    name: 'PromiseJar',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.PromiseJar,
  },
  {
    name: 'DecisionTree',
    source: 'ToolboxComponents.tsx',
    status: 'global' as const,
    component: ToolboxComponents.DecisionTree,
  },
  {
    name: 'NeoMondrian',
    source: 'VisualComponents.tsx',
    status: 'legacy/demo' as const,
    component: VisualComponents.NeoMondrian,
  },
  {
    name: 'BlendModeStudy',
    source: 'VisualComponents.tsx',
    status: 'legacy/demo' as const,
    component: VisualComponents.BlendModeStudy,
  },
  {
    name: 'EditorialSpread',
    source: 'VisualComponents.tsx',
    status: 'legacy/demo' as const,
    component: VisualComponents.EditorialSpread,
  },
  {
    name: 'DepthStack',
    source: 'VisualComponents.tsx',
    status: 'legacy/demo' as const,
    component: VisualComponents.DepthStack,
  },
  {
    name: 'RhythmScale',
    source: 'VisualComponents.tsx',
    status: 'legacy/demo' as const,
    component: VisualComponents.RhythmScale,
  },
  {
    name: 'WabiSabiButton',
    source: 'WabiSabiComponents.tsx',
    status: 'global' as const,
    component: WabiSabiComponents.WabiSabiButton,
  },
  {
    name: 'DigitalKintsugi',
    source: 'WabiSabiComponents.tsx',
    status: 'global' as const,
    component: WabiSabiComponents.DigitalKintsugi,
  },
  {
    name: 'WatercolorTrail',
    source: 'WabiSabiComponents.tsx',
    status: 'global' as const,
    component: WabiSabiComponents.WatercolorTrail,
  },
  {
    name: 'DriftingThoughts',
    source: 'WabiSabiComponents.tsx',
    status: 'global' as const,
    component: WabiSabiComponents.DriftingThoughts,
  },
  {
    name: 'ImperfectGrid',
    source: 'WabiSabiComponents.tsx',
    status: 'global' as const,
    component: WabiSabiComponents.ImperfectGrid,
  },
]

const entries: AuditEntry[] = rawEntries.map(entry => {
  const recommendation = classify(entry.name, entry.status)
  const base = { ...entry, recommendation }
  return {
    ...base,
    props: commonProps[entry.name],
    skipPreview: skipPreviewByName[entry.name],
    bullets: bulletsFor(base),
    paragraph: paragraphFor(base),
  }
})

class PreviewErrorBoundary extends Component<
  { name: string; children: React.ReactNode },
  { error?: Error }
> {
  state: { error?: Error } = {}

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <strong>{this.props.name}</strong> n’a pas pu être rendu : {this.state.error.message}
        </div>
      )
    }

    return this.props.children
  }
}

function ComponentPreview({ entry }: { entry: AuditEntry }) {
  if (entry.skipPreview || !entry.component) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
        Preview désactivée : {entry.skipPreview ?? 'composant non disponible'}
      </div>
    )
  }

  return (
    <PreviewErrorBoundary name={entry.name}>
      <div className="audit-preview relative min-h-28 overflow-hidden rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
        {createElement(entry.component, entry.props ?? {}, entry.children)}
      </div>
    </PreviewErrorBoundary>
  )
}

function FeedbackControls({
  entry,
  feedback,
  onChange,
}: {
  entry: AuditEntry
  feedback: ComponentFeedback
  onChange: (feedback: ComponentFeedback) => void
}) {
  const setDecision = (decision: HumanDecision) => {
    onChange({
      ...feedback,
      decision: feedback.decision === decision ? undefined : decision,
      updatedAt: new Date().toISOString(),
    })
  }

  const setNote = (note: string) => {
    onChange({ ...feedback, note, updatedAt: new Date().toISOString() })
  }

  return (
    <div className="mt-5 border-t border-slate-200 pt-5">
      <h5 className="mb-3 text-sm font-black">Ta décision</h5>
      <div className="grid gap-2 sm:grid-cols-3">
        {(['keep', 'remove', 'unsure'] as HumanDecision[]).map(decision => {
          const checked = feedback.decision === decision
          return (
            <label
              key={decision}
              className={`flex items-center gap-2 rounded-2xl border p-3 text-sm font-semibold transition ${
                checked
                  ? humanDecisionClasses[decision]
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => setDecision(decision)}
                className="h-4 w-4 accent-slate-900"
              />
              {humanDecisionLabels[decision]}
            </label>
          )
        })}
      </div>
      <label className="mt-3 block">
        <span className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">
          Note libre
        </span>
        <textarea
          value={feedback.note}
          onChange={event => setNote(event.target.value)}
          placeholder={`Pourquoi ${entry.name} est utile, à supprimer ou à revoir ?`}
          className="min-h-24 w-full rounded-2xl border border-slate-200 bg-white p-3 text-sm leading-relaxed text-slate-800 outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-200"
        />
      </label>
    </div>
  )
}

function RecommendationBadge({ recommendation }: { recommendation: Recommendation }) {
  const classes: Record<Recommendation, string> = {
    keep: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    refactor: 'bg-blue-100 text-blue-800 border-blue-200',
    merge: 'bg-amber-100 text-amber-800 border-amber-200',
    archive: 'bg-slate-100 text-slate-700 border-slate-200',
    remove: 'bg-red-100 text-red-800 border-red-200',
    inspect: 'bg-violet-100 text-violet-800 border-violet-200',
  }

  return (
    <span
      className={`rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wide ${classes[recommendation]}`}
    >
      {recommendation}
    </span>
  )
}

const groupedEntries = entries.reduce<Record<string, AuditEntry[]>>((acc, entry) => {
  const key =
    entry.status === 'global'
      ? 'Palette globale MDX active'
      : 'Composants legacy, démo ou hors palette globale'
  acc[key] = acc[key] ?? []
  acc[key].push(entry)
  return acc
}, {})

export default function BlogComponentsAudit() {
  const [feedbackByEntry, setFeedbackByEntry] = useState<Record<string, ComponentFeedback>>({})
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      if (raw) setFeedbackByEntry(JSON.parse(raw) as Record<string, ComponentFeedback>)
    } catch (error) {
      console.warn('Impossible de charger les réponses audit composants blog', error)
    }
  }, [])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbackByEntry))
    } catch (error) {
      console.warn('Impossible de persister les réponses audit composants blog', error)
    }
  }, [feedbackByEntry])

  const updateFeedback = (entry: AuditEntry, feedback: ComponentFeedback) => {
    setFeedbackByEntry(current => ({ ...current, [entryKey(entry)]: feedback }))
  }

  const exportPayload = useMemo(
    () => ({
      version: 1,
      storageKey: STORAGE_KEY,
      exportedAt: new Date().toISOString(),
      entries: entries.map(entry => ({
        name: entry.name,
        source: entry.source,
        currentStatus: entry.status,
        initialRecommendation: entry.recommendation,
        humanDecision: feedbackByEntry[entryKey(entry)]?.decision ?? null,
        note: feedbackByEntry[entryKey(entry)]?.note ?? '',
        updatedAt: feedbackByEntry[entryKey(entry)]?.updatedAt ?? null,
      })),
    }),
    [feedbackByEntry]
  )

  const exportJson = useMemo(() => JSON.stringify(exportPayload, null, 2), [exportPayload])

  const copyExport = async () => {
    await navigator.clipboard.writeText(exportJson)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  const downloadExport = () => {
    const blob = new Blob([exportJson], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `blog-components-audit-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const feedbackCounts = entries.reduce(
    (acc, entry) => {
      const decision = feedbackByEntry[entryKey(entry)]?.decision
      if (decision) acc[decision] += 1
      return acc
    },
    { keep: 0, remove: 0, unsure: 0 } as Record<HumanDecision, number>
  )

  const counts = entries.reduce(
    (acc, entry) => {
      acc.total += 1
      acc[entry.status] += 1
      acc[entry.recommendation] += 1
      return acc
    },
    {
      total: 0,
      global: 0,
      'legacy/demo': 0,
      keep: 0,
      refactor: 0,
      merge: 0,
      archive: 0,
      remove: 0,
      inspect: 0,
    } as Record<string, number>
  )

  return (
    <div className="min-h-screen bg-[#f8f7f4] text-slate-900">
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-8">
        <header className="mb-10 rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em] text-slate-500">
            Dev only · Epic #534 · Issue #542
          </p>
          <h1 className="max-w-4xl text-4xl font-black tracking-tight md:text-6xl">
            Audit visuel des composants éditoriaux blog
          </h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-slate-600">
            Cette page rassemble tous les composants React éditoriaux trouvés dans{' '}
            <code>features/blog/components</code>. Chaque row montre une preview quand elle est
            sûre, puis une recommandation provisoire pour décider quoi garder, refactorer, fusionner
            ou archiver.
          </p>
          <dl className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-6">
            {[
              ['Total', counts.total],
              ['Globaux', counts.global],
              ['Legacy/démo', counts['legacy/demo']],
              ['Keep', counts.keep],
              ['Refactor', counts.refactor],
              ['Archive', counts.archive],
            ].map(([label, value]) => (
              <div key={label} className="rounded-2xl bg-slate-50 p-4">
                <dt className="text-xs font-semibold uppercase text-slate-500">{label}</dt>
                <dd className="mt-1 text-3xl font-black">{value}</dd>
              </div>
            ))}
          </dl>

          <section className="mt-6 rounded-[1.5rem] border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="text-lg font-black">Collecte de décisions</h2>
                <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">
                  Les réponses sont persistées dans le navigateur via <code>localStorage</code>.
                  Pour me les transmettre, copie ou télécharge l’export JSON après ta revue.
                </p>
                <div className="mt-4 flex flex-wrap gap-2 text-sm font-semibold">
                  <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-800">
                    Garder : {feedbackCounts.keep}
                  </span>
                  <span className="rounded-full bg-red-100 px-3 py-1 text-red-800">
                    Supprimer : {feedbackCounts.remove}
                  </span>
                  <span className="rounded-full bg-violet-100 px-3 py-1 text-violet-800">
                    Je ne sais pas : {feedbackCounts.unsure}
                  </span>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyExport}
                  className="rounded-full bg-slate-900 px-4 py-2 text-sm font-bold text-white transition hover:bg-slate-700"
                >
                  {copied ? 'JSON copié' : 'Copier le JSON'}
                </button>
                <button
                  type="button"
                  onClick={downloadExport}
                  className="rounded-full border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-800 transition hover:bg-slate-100"
                >
                  Télécharger
                </button>
              </div>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-bold text-slate-700">
                Voir l’export JSON
              </summary>
              <textarea
                readOnly
                value={exportJson}
                className="mt-3 h-64 w-full rounded-2xl border border-slate-200 bg-white p-3 font-mono text-xs text-slate-700"
              />
            </details>
          </section>
        </header>

        {Object.entries(groupedEntries).map(([group, groupEntries]) => (
          <section key={group} className="mb-12">
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight">{group}</h2>
                <p className="text-sm text-slate-500">{groupEntries.length} composants</p>
              </div>
            </div>

            <div className="space-y-5">
              {groupEntries.map(entry => (
                <article
                  key={`${entry.source}-${entry.name}`}
                  className="grid gap-4 rounded-[2rem] border border-slate-200 bg-white p-4 shadow-sm lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] lg:p-6"
                >
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <h3 className="text-xl font-black">{entry.name}</h3>
                      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                        {entry.source}
                      </span>
                      <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
                        {entry.status}
                      </span>
                    </div>
                    <ComponentPreview entry={entry} />
                  </div>

                  <aside className="rounded-[1.5rem] bg-slate-50 p-5">
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h4 className="font-bold">Commentaire d’audit</h4>
                      <RecommendationBadge recommendation={entry.recommendation} />
                    </div>
                    <ul className="mb-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
                      {entry.bullets.map(bullet => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                    <p className="text-sm leading-relaxed text-slate-600">{entry.paragraph}</p>
                    <FeedbackControls
                      entry={entry}
                      feedback={feedbackByEntry[entryKey(entry)] ?? { note: '' }}
                      onChange={feedback => updateFeedback(entry, feedback)}
                    />
                  </aside>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
