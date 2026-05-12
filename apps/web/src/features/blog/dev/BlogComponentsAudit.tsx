import React, { Component, createElement, useEffect, useMemo, useState } from 'react'
import * as ArchitectureComponents from '../components/ArchitectureComponents'
import * as AtomComponents from '../components/AtomComponents'
import * as BlockComponents from '../components/BlockComponents'
import * as BusinessComponents from '../components/BusinessComponents'
import * as ConnectionComponents from '../components/ConnectionComponents'
import * as EcologyComponents from '../components/EcologyComponents'
import * as EthicalComponents from '../components/EthicalComponents'
import * as EvenMoreTools from '../components/EvenMoreTools'
import * as ExtraTools from '../components/ExtraTools'
import * as HighlightCommentSystem from '../components/HighlightCommentSystem'
import * as Layout from '../components/Layout'
import { FloatingActionMenu } from './PrototypeFloatingActionMenu'
import * as LearningComponents from '../components/LearningComponents'
import * as MarketingComponents from '../components/MarketingComponents'
import * as MomentumComponents from '../components/MomentumComponents'
import * as MoreTools from '../components/MoreTools'
import * as NewInteractiveComponents from '../components/NewInteractiveComponents'
import * as ProductivityComponents from '../components/ProductivityComponents'
import * as ResilienceComponents from '../components/ResilienceComponents'
import * as RitualComponents from '../components/RitualComponents'
import * as SensoryComponents from '../components/SensoryComponents'
import * as StructuralComponents from '../components/StructuralComponents'
import * as SystemComponents from '../components/SystemComponents'
import * as TimeComponents from '../components/TimeComponents'
import * as ToolboxComponents from '../components/ToolboxComponents'
import * as VisualComponents from '../components/VisualComponents'
import * as WabiSabiComponents from '../components/WabiSabiComponents'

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
  MermaidDiagram:
    'Preview désactivée : Mermaid n’est pas chargé dans la page d’audit, sinon la syntaxe brute s’affiche.',
  DoubleDiamondProcess:
    'Preview désactivée : ce composant encapsule MermaidDiagram et afficherait le diagramme en syntaxe brute.',
  Flywheel:
    'Preview désactivée : ce composant encapsule MermaidDiagram et afficherait le diagramme en syntaxe brute.',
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

interface AuditProfile {
  recommendation?: Recommendation
  utility: string
  limit: string
  risk: string
  paragraph: string
}

const sourceThemes: Record<string, string> = {
  'ArchitectureComponents.tsx': 'métaphore d’architecture business',
  'BusinessComponents.tsx': 'conversion ou offre commerciale',
  'ConnectionComponents.tsx': 'relation humaine et présence numérique',
  'EcologyComponents.tsx': 'écologie de l’attention',
  'EthicalComponents.tsx': 'design éthique',
  'EvenMoreTools.tsx': 'hygiène numérique',
  'ExtraTools.tsx': 'outil bonus de réflexion',
  'LearningComponents.tsx': 'apprentissage ou modèle mental',
  'MarketingComponents.tsx': 'marketing doux',
  'MoreTools.tsx': 'outil cognitif complémentaire',
  'ProductivityComponents.tsx': 'productivité douce',
  'RitualComponents.tsx': 'rituel personnel',
  'SensoryComponents.tsx': 'expérience sensorielle',
  'StructuralComponents.tsx': 'schéma de pensée ou structure',
  'TimeComponents.tsx': 'rapport au temps',
  'VisualComponents.tsx': 'exploration visuelle',
}

const auditProfiles: Record<string, Partial<AuditProfile>> = {
  MoodDivider: {
    utility:
      'Séparateur simple et lisible : utile pour donner une respiration entre deux idées sans voler l’attention au texte.',
    limit: 'N’apporte pas de sens par lui-même ; à éviter si l’article est déjà très fragmenté.',
    risk: 'Risque faible : composant statique, peu susceptible de casser le mobile.',
    paragraph:
      'À garder comme séparateur par défaut de la palette éditoriale, surtout pour les articles longs ou contemplatifs.',
  },
  WaveDivider: {
    utility:
      'Alternative plus expressive au séparateur classique, pertinente pour une transition douce ou une rupture de ton.',
    limit: 'Plus décoratif que sémantique ; peut devenir répétitif si utilisé avec MoodDivider.',
    risk: 'Risque faible côté technique, mais risque éditorial de décor inutile.',
    paragraph:
      'À garder si l’on veut deux niveaux de respiration visuelle : MoodDivider discret, WaveDivider plus illustratif.',
  },
  ZenCheckpoint: {
    utility:
      'Très aligné avec le blog : transforme la lecture en pause consciente et signale un moment de respiration.',
    limit: 'Interaction locale non persistée ; utile surtout dans les articles longs.',
    risk: 'À vérifier au clavier et avec lecteurs d’écran, car le changement d’état est purement client.',
    paragraph:
      'À garder, mais avec une règle d’usage stricte : une seule pause par article long, jamais comme gadget.',
  },
  QuoteCard: {
    utility:
      'Donne du poids à une phrase manifeste ou une citation forte, avec un rendu plus premium qu’un blockquote Markdown.',
    limit: 'Demande un vrai propos mémorable ; utilisé sur une phrase faible, il amplifie du vide.',
    risk: 'Risque faible, mais vérifier les longues citations sur mobile.',
    paragraph:
      'À garder comme composant de citation premium, complémentaire au blockquote Markdown simple.',
  },
  KeyTakeawayList: {
    utility:
      'Excellent composant de synthèse : aide à scanner les apprentissages et à conclure une section.',
    limit: 'Peut uniformiser tous les articles si chaque section finit en checklist.',
    risk: 'Risque faible ; vérifier seulement les items très longs sur petit écran.',
    paragraph:
      'À garder fortement : c’est l’un des composants les plus utiles pour Ticket Violet / Love Coins et les guides.',
  },
  GlassCard: {
    utility:
      'Bonne carte de définition pour clarifier un terme comme Love Coins, Ticket Rose ou Ticket Violet.',
    limit: 'Usage plutôt conceptuel ; pas adapté aux listes longues ni aux données tabulaires.',
    risk: 'Risque faible, avec une attention au contraste selon le thème.',
    paragraph: 'À garder comme bloc “définition / glossaire” sobre et réutilisable.',
  },
  TooltipTerm: {
    utility: 'Utile pour expliquer un terme sans casser le flux de lecture.',
    limit: 'Dépend du hover : l’expérience mobile et clavier est moins évidente.',
    risk: 'Risque accessibilité réel si l’information dans le tooltip est indispensable.',
    paragraph:
      'À garder seulement si l’information reste compréhensible sans tooltip ; sinon préférer GlassCard ou une note.',
  },
  SoftBadge: {
    utility:
      'Atom pratique pour signaler un statut, une catégorie ou une limite courte dans le texte.',
    limit: 'Ne doit pas remplacer une vraie explication ; badge = accent, pas contenu.',
    risk: 'Risque faible ; contrôler le contraste des variantes salmon/sky.',
    paragraph: 'À garder comme primitive éditoriale légère.',
  },
  SoftLinkButton: {
    utility: 'Permet un CTA doux dans un article sans sortir l’artillerie d’un gros bloc promo.',
    limit: 'Le style et le comportement doivent rester cohérents avec les CTA du site.',
    risk: 'Risque faible, mais vérifier les libellés explicites et l’état focus.',
    paragraph:
      'À garder si les CTA inline sont fréquents ; sinon un shortcode Button peut suffire.',
  },
  ComparisonTable: {
    utility:
      'Très utile pour comparer deux approches “avant / maintenant” quand la donnée est vraiment tabulaire.',
    limit: 'Structure figée en trois colonnes ; moins flexible qu’un composant cards mobile.',
    risk: 'Risque mobile élevé : c’est précisément le type de composant/table qui peut provoquer l’overflow.',
    paragraph: 'À garder seulement après correction responsive ; candidat direct pour #539.',
  },
  VerticalStepper: {
    utility: 'Excellent pour transformer un parcours ou une méthode en étapes lisibles.',
    limit: 'Moins adapté si les étapes ont beaucoup de contenu riche ou des sous-listes.',
    risk: 'Risque faible ; vérifier l’alignement et les textes longs sur mobile.',
    paragraph: 'À garder : bon candidat pour restructurer les exemples de parcours Love Coins.',
  },
  InfoAccordion: {
    utility: 'Pratique pour FAQ ou détails secondaires qui ne doivent pas interrompre la lecture.',
    limit: 'La prop content est une string : peu adaptée au contenu riche MDX.',
    risk: 'Risque accessibilité si l’état ouvert/fermé n’est pas annoncé correctement.',
    paragraph:
      'À refactorer ou remplacer par le shortcode Accordion si l’on veut du contenu riche et accessible.',
  },
  SoftCodeBlock: {
    recommendation: 'refactor',
    utility:
      'Le seul composant existant avec une vraie action copier, utile pour snippets techniques.',
    limit: 'Trop orienté code pour servir de composant copy générique texte/prompt/URL.',
    risk: 'Risque de détournement : on pourrait l’utiliser pour du non-code au lieu de créer CopyBlock.',
    paragraph: 'À garder pour le code, mais créer un composant copy non-code séparé (#538).',
  },
  NewsletterBox: {
    recommendation: 'refactor',
    utility: 'Bloc de conversion utile en fin d’article si la newsletter devient un vrai canal.',
    limit: 'Formulaire actuellement mocké : il ne doit pas être validé tel quel en production.',
    risk: 'Risque fort de faux CTA si le submit ne branche aucun service.',
    paragraph:
      'À refactorer avant usage public, ou archiver si la newsletter n’est pas prioritaire.',
  },
  ProductCard: {
    recommendation: 'refactor',
    utility: 'Pertinent pour relier un article à une offre comme Ticket Violet.',
    limit: 'Le bouton est interne au composant et pas assez piloté par des props de lien/CTA.',
    risk: 'Risque de carte promo hardcodée ou non traçable.',
    paragraph:
      'À refactorer avant validation : props complètes, lien réel et cohérence avec les cards shop.',
  },
  ProductCardCta: {
    recommendation: 'refactor',
    utility: 'Alias utile en intention CTA, mais doublonne ProductCard.',
    limit: 'Alias sans différence fonctionnelle claire.',
    risk: 'Risque de confusion dans la palette : deux noms pour le même comportement.',
    paragraph:
      'À fusionner conceptuellement : garder un seul nom public, probablement ProductCardCta si usage CTA.',
  },
  NewsletterBoxCta: {
    recommendation: 'refactor',
    utility: 'Nom plus explicite que NewsletterBox pour un bloc de conversion.',
    limit: 'Alias sans comportement distinct.',
    risk: 'Même risque que NewsletterBox : formulaire mocké.',
    paragraph:
      'À conserver seulement si NewsletterBox est renommé en CTA officiel ; sinon supprimer l’alias.',
  },
  EventCardCta: {
    recommendation: 'refactor',
    utility: 'Utile pour relier un article à un atelier ou événement concret.',
    limit: 'Nécessite des props fiables et une cohérence avec les cards events existantes.',
    risk: 'Risque de divergence avec le design/booking event.',
    paragraph: 'À garder après alignement avec les composants event officiels.',
  },
  AuthorBio: {
    recommendation: 'refactor',
    utility: 'Bloc auteur utile en fin d’article pour crédibilité et incarnation.',
    limit: 'Contenu actuellement hardcodé et avatar placeholder.',
    risk: 'Risque public évident : afficher une fausse bio/auteur.',
    paragraph:
      'À refactorer avec données réelles ou retirer du MDX si le layout gère déjà l’auteur.',
  },
  MermaidDiagram: {
    utility:
      'Très puissant pour expliquer un flow ou une architecture sans créer un composant ad hoc.',
    limit: 'Dépend de Mermaid côté client ; la syntaxe doit rester simple.',
    risk: 'Risque de rendu cassé si Mermaid n’est pas chargé ou si le diagramme est trop large.',
    paragraph: 'À garder, avec guide d’usage et validation mobile pour chaque diagramme.',
  },
  GentleChart: {
    utility: 'Bon pour illustrer une tendance simple avec un style cohérent au blog.',
    limit: 'Données fixes dans le composant : peu réutilisable tel quel.',
    risk: 'Risque de faux graphique si les données ne sont pas injectées ou sourcées.',
    paragraph: 'À refactorer vers des props si on veut le garder ; sinon archiver comme démo.',
  },
  FeedbackLoopCircle: {
    utility:
      'Schéma clair pour les boucles action/repos/observation, bien aligné slow productivity.',
    limit: 'Contenu textuel interne fixe.',
    risk: 'Risque mobile modéré si les labels dépassent ou se chevauchent.',
    paragraph:
      'À garder si on accepte son vocabulaire fixe, ou refactorer pour rendre les labels paramétrables.',
  },
  ConceptConstellation: {
    utility: 'Peut aider à explorer des relations entre concepts dans un article de pensée.',
    limit: 'Interaction plus lourde qu’un simple schéma.',
    risk: 'Risque mobile/accessibilité : graphe interactif difficile à manipuler au tactile.',
    paragraph:
      'À garder seulement pour des articles très conceptuels ; sinon MermaidDiagram suffit souvent.',
  },
  DecisionTree: {
    utility: 'Fort potentiel pour guider un choix lecteur étape par étape.',
    limit: 'Doit être paramétrable pour éviter un arbre générique figé.',
    risk: 'Risque de logique opaque si les réponses ne sont pas clairement formulées.',
    paragraph:
      'À garder comme outil fort, mais à refactorer avec données en props avant usage sérieux.',
  },
  EisenhowerMatrix: {
    utility: 'Très aligné avec productivité douce : priorisation concrète et compréhensible.',
    limit: 'Tâches de démo hardcodées.',
    risk: 'Risque mobile sur la grille carrée et l’interaction de tri.',
    paragraph: 'À garder après remplacement des tâches mockées par props ou mode exemple assumé.',
  },
  FiveWhysExcavator: {
    utility: 'Exercice introspectif utile pour creuser une cause sans quitter l’article.',
    limit: 'Interaction locale non sauvegardée.',
    risk: 'Risque faible si présenté comme exercice éphémère.',
    paragraph:
      'À garder pour les articles atelier/introspection ; préciser que rien n’est sauvegardé.',
  },
  BrainDump: {
    utility: 'Très bon fit éditorial : transformer la charge mentale en geste de décharge.',
    limit: 'Les pensées ne sont pas sauvegardées, ce qui peut être voulu ou frustrant.',
    risk: 'Risque de confusion privacy si l’utilisateur pense que les données partent quelque part.',
    paragraph: 'À garder avec microcopy claire : exercice local, rien n’est envoyé.',
  },
  ErrorReframer: {
    utility: 'Excellent pour l’univers “douceur numérique” : humaniser les erreurs techniques.',
    limit: 'Peut sembler gadget si les exemples sont trop fictifs.',
    risk: 'Risque faible ; vérifier que les messages restent lisibles.',
    paragraph: 'À garder comme composant signature pour articles tech accessibles.',
  },
  MindsetFlipper: {
    utility: 'Bon composant de reframing avant/après mental.',
    limit: 'Chevauche plusieurs composants “perspective / mindset”.',
    risk: 'Risque de doublon avec PerspectiveShifter ou PatternTransformer.',
    paragraph: 'À garder comme version canonique du reframing, puis archiver les doublons.',
  },
  BeforeAfterSlider: {
    utility: 'Très utile pour comparer deux visuels, audits ou transformations.',
    limit: 'Demande deux images pertinentes et optimisées.',
    risk: 'Risque accessibilité/mobile : slider invisible au clavier si non traité.',
    paragraph: 'À garder avec exigences fortes : alt, clavier, images locales optimisées.',
  },
  WorryShredder: {
    utility: 'Exercice cathartique fort, cohérent avec hygiène mentale et lâcher prise.',
    limit: 'Interaction très scénarisée ; à utiliser rarement.',
    risk: 'Risque privacy perçu : préciser que le texte reste local.',
    paragraph: 'À garder comme outil fort ponctuel, pas comme composant courant.',
  },
  DriftingThoughts: {
    utility: 'Poétique et utile pour matérialiser le lâcher prise.',
    limit: 'Animation décorative après saisie ; peu informative.',
    risk: 'Risque motion/accessibilité, prévoir reduced-motion.',
    paragraph: 'À garder si l’expérience reste douce et optionnelle.',
  },
  KintsugiCard: {
    utility: 'Métaphore visuelle forte autour de l’erreur réparée.',
    limit: 'Spécifique à la résilience ; pas généraliste.',
    risk: 'Risque faible, mais vérifier animation et contraste.',
    paragraph: 'À garder pour articles résilience/erreur, sinon éviter hors contexte.',
  },
  DigitalKintsugi: {
    recommendation: 'merge',
    utility: 'Même territoire symbolique que KintsugiCard.',
    limit: 'Doublon de métaphore kintsugi avec nom différent.',
    risk: 'Risque de palette confuse : deux composants racontent presque la même chose.',
    paragraph: 'À fusionner avec KintsugiCard ou archiver la variante la moins robuste.',
  },
  InteractiveHighlight: {
    recommendation: 'merge',
    utility: 'Met en avant un mot dans le flux du texte.',
    limit: 'Chevauche TooltipTerm et le Markdown strong/mark.',
    risk: 'Risque hover-only et décoratif.',
    paragraph: 'À fusionner avec TooltipTerm ou remplacer par un style Markdown plus simple.',
  },
  MoodSlider: {
    recommendation: 'merge',
    utility: 'Permet un feedback émotionnel léger.',
    limit: 'Chevauche SentimentPoll, avec une interaction moins explicite.',
    risk: 'Risque de feedback non exploité.',
    paragraph: 'À archiver ou fusionner avec SentimentPoll qui est plus clair pour le lecteur.',
  },
  SentimentPoll: {
    utility: 'Micro-feedback simple et compréhensible en fin de section.',
    limit: 'Non persisté : c’est plus une sensation d’interaction qu’une vraie donnée.',
    risk: 'Risque de promesse implicite si on laisse croire que l’avis est collecté.',
    paragraph:
      'À garder seulement si présenté comme réaction locale, ou brancher à un vrai système.',
  },
  ReactionButton: {
    utility: 'Signal affectif simple type clap/cœur.',
    limit: 'Compteur local fake/non persisté.',
    risk: 'Risque de métrique trompeuse si affichée comme réelle.',
    paragraph:
      'À refactorer avec persistance ou archiver ; ne pas afficher de faux compteur public.',
  },
  FocusTimer: {
    utility: 'Outil fort pour articles productivité/action.',
    limit: 'Très engageant : il sort le lecteur de la lecture passive.',
    risk: 'Risque mobile et notification/temps si le timer n’est pas robuste.',
    paragraph: 'À garder uniquement comme outil atelier, pas dans un article informatif standard.',
  },
  WatercolorTrail: {
    recommendation: 'archive',
    utility: 'Effet sensoriel joli mais sans fonction éditoriale claire.',
    limit: 'Dépend de la souris ; presque inutile mobile.',
    risk: 'Risque performance/motion pour un bénéfice faible.',
    paragraph: 'À archiver sauf article très spécifique sur interaction sensorielle.',
  },
  CursorFollower: {
    recommendation: 'archive',
    utility: 'Démonstration d’interaction curseur.',
    limit: 'Desktop-only et entre en tension avec le custom cursor global.',
    risk: 'Risque UX élevé : peut perturber ou masquer le curseur.',
    paragraph: 'À archiver pour éviter de mélanger audit curseur et contenu éditorial.',
  },
  ImageReveal: {
    recommendation: 'archive',
    utility: 'Effet avant/révélation visuelle intéressant en démo.',
    limit: 'Hover-only ; faible valeur sur mobile.',
    risk: 'Risque que le contenu soit invisible au tactile.',
    paragraph: 'À remplacer par BeforeAfterSlider si le besoin est une vraie comparaison.',
  },
  TiltCard: {
    recommendation: 'archive',
    utility: 'Donne une sensation premium en hover.',
    limit: 'Effet décoratif peu éditorial.',
    risk: 'Risque desktop-only et motion inutile.',
    paragraph: 'À archiver sauf usage showroom/design system.',
  },
  MagneticButton: {
    recommendation: 'archive',
    utility: 'Micro-interaction de bouton intéressante en laboratoire UI.',
    limit: 'Ne porte pas de contenu éditorial.',
    risk: 'Risque gadget et comportement imprévisible au tactile.',
    paragraph: 'À archiver pour réduire la palette publique.',
  },
  SoftColorPalette: {
    recommendation: 'archive',
    utility: 'Utile uniquement dans un article sur palettes/couleurs.',
    limit: 'Générateur fake et données non persistées.',
    risk: 'Risque de composant outil sans vraie fonctionnalité.',
    paragraph: 'À archiver tant qu’aucun article design/couleur ne le justifie.',
  },
  FontPlayground: {
    recommendation: 'archive',
    utility: 'Peut illustrer une différence typo dans un article design.',
    limit: 'Très niche pour le blog actuel.',
    risk: 'Risque de distraction visuelle.',
    paragraph: 'À archiver sauf besoin éditorial explicite autour de la typographie.',
  },
}

function fallbackProfile(
  entry: Pick<AuditEntry, 'name' | 'status' | 'source' | 'recommendation'>
): AuditProfile {
  const theme = sourceThemes[entry.source] ?? 'composant éditorial'
  const isLegacy = entry.status === 'legacy/demo'
  const nameHint = entry.name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
  const utility = isLegacy
    ? `${entry.name} semble être une exploration ${theme} : à juger sur sa capacité à servir un vrai passage d’article, pas seulement une démo.`
    : `${entry.name} sert de ${nameHint} dans la palette active : vérifier s’il clarifie réellement le texte ou s’il ajoute surtout une interaction.`
  const limit = entry.name.match(/Card|Box|Gallery|Modal|Board|Wall|Grid/)
    ? 'Limite concrète : rendu visuel assez spécifique, souvent avec contenus/images hardcodés à remplacer avant usage public.'
    : entry.name.match(/Slider|Switch|Button|Timer|Generator|Player|Tracker|Toggle/)
      ? 'Limite concrète : interaction locale ou démonstrative, à valider au clavier, mobile et reduced-motion.'
      : entry.name.match(/Map|Chart|Diagram|Matrix|Tree|Flow|Scale|Compass|Constellation/)
        ? 'Limite concrète : composant de visualisation potentiellement large, à tester en responsive avant validation.'
        : 'Limite concrète : rôle éditorial à préciser pour éviter un composant de plus dans une palette déjà dense.'
  const risk = isLegacy
    ? `Risque : ${entry.name} n’est pas dans la palette globale ; l’utiliser en publié encouragerait les imports directs depuis les démos.`
    : `Risque : ${entry.name} est disponible en MDX aujourd’hui, donc une mauvaise décision se propage facilement aux articles publiés.`
  const action = {
    keep: `Garder ${entry.name} seulement si la revue confirme une valeur éditoriale claire et un mobile propre.`,
    refactor: `Refactorer ${entry.name} avant validation, surtout si des données mockées ou un comportement fake apparaissent dans la preview.`,
    merge: `Chercher un composant voisin avant de garder ${entry.name} : la priorité est de réduire les doublons.`,
    archive: `Archiver ${entry.name} par défaut si aucun cas d’usage précis n’émerge pendant ta revue.`,
    remove: `Supprimer ${entry.name} uniquement après vérification d’absence d’usage réel.`,
    inspect: `Inspecter ${entry.name} manuellement : la preview doit décider si le composant mérite une fiche d’usage.`,
  }[entry.recommendation]
  return { utility, limit, risk, paragraph: action }
}

function profileFor(
  entry: Pick<AuditEntry, 'name' | 'status' | 'source' | 'recommendation'>
): AuditProfile {
  const fallback = fallbackProfile(entry)
  return { ...fallback, ...auditProfiles[entry.name] }
}

function classify(name: string, status: ComponentStatus): Recommendation {
  if (auditProfiles[name]?.recommendation) return auditProfiles[name].recommendation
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
  const profile = profileFor(entry)
  return [profile.utility, profile.limit, profile.risk]
}

function paragraphFor(
  entry: Pick<AuditEntry, 'name' | 'status' | 'source' | 'recommendation'>
): string {
  return profileFor(entry).paragraph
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
    source: 'dev/PrototypeFloatingActionMenu.tsx',
    status: 'legacy/demo' as const,
    component: FloatingActionMenu,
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
