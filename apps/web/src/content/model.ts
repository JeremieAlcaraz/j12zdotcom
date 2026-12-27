/**
 * Modèle canonique du contenu — v1
 *
 * Enums et helpers partagés par les 3 collections (blog, shop, events).
 * Utilisé par config.ts (schémas Zod) et normalize.ts (normalisation legacy).
 */

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------

export const THEMES = [
  'notion',
  'automatisation',
  'ai',
  'agents-ai',
  'sante',
  'prendre-soin',
  'productivite',
  'creativite',
  'numerique',
  'organisation',
  'freelance',
  // blog themes
  'design',
  'systemes',
  'lenteur',
  'pensee',
  'rituels',
  'outils',
] as const

export const FORMATS = [
  'guide',
  'tutoriel',
  'retour-experience',
  'ressource',
  'video',
  'podcast',
  'atelier',
  'conference',
  'meetup',
  'formation',
  'masterclass',
] as const

export const LEVELS = ['debutant', 'intermediaire', 'avance'] as const

// Event levels keep the canonical English identifiers exported by j12zcontent.
// Public French labels live in the events feature, not in frontmatter.
export const EVENT_LEVELS = ['novice', 'beginner', 'intermediate', 'advanced'] as const

export const MODES = ['presentiel', 'en-ligne', 'hybride'] as const

export const OFFER_TYPES = [
  'templates-notion',
  'musiques',
  'prompts',
  'divers',
  'formation',
  'coaching',
  'ateliers',
  'integration',
  'ticket',
] as const

/**
 * - `from`  : prix de départ, affiché « À partir de … »
 * - `quote` : pas de prix public, affiché « Sur devis ». Jamais gratuit, jamais achetable en ligne.
 */
export const PRICE_TYPES = ['from', 'quote'] as const

// Canonical split status model
export const EDITORIAL_STATUSES = ['dev', 'draft', 'review', 'published'] as const
export const EVENT_LIFECYCLE_STATUSES = ['upcoming', 'past', 'archived'] as const
export const OFFER_LIFECYCLE_STATUSES = ['active', 'archived'] as const

export const MASCOT_POSTURES = ['pointing', 'waving', 'neutral'] as const

export type MascotPostureRegistryEntry = {
  description: string
  aliases: string[]
}

export const MASCOT_POSTURE_REGISTRY: Record<
  (typeof MASCOT_POSTURES)[number],
  MascotPostureRegistryEntry
> = {
  pointing: {
    description: 'Quand la mascotte doit attirer l’attention sur un élément précis.',
    aliases: ['point', 'pointer', 'show', 'montrer', 'indique', 'indicating'],
  },
  waving: {
    description: 'Quand la mascotte doit saluer/accueillir avec une posture amicale.',
    aliases: ['wave', 'hello', 'salut', 'accueil', 'greeting'],
  },
  neutral: {
    description: 'Posture par défaut quand aucune intention spécifique n’est demandée.',
    aliases: ['default', 'normal', 'calm', 'neutre', 'par defaut'],
  },
} as const

// ---------------------------------------------------------------------------
// Types dérivés
// ---------------------------------------------------------------------------

export type Theme = (typeof THEMES)[number]
export type Format = (typeof FORMATS)[number]
export type Level = (typeof LEVELS)[number]
export type EventLevel = (typeof EVENT_LEVELS)[number]
export type EventToolAccess = 'free' | 'paid'

export interface EventPrerequisiteTool {
  id: string
  label: string
  required: boolean
  access: EventToolAccess
  acceptedPlans: string[]
}

export interface EventPrerequisites {
  paidToolsRequired: boolean
  preparationRequired: boolean
  tools: EventPrerequisiteTool[]
  preparation: string[]
}

export type Mode = (typeof MODES)[number]
export type OfferType = (typeof OFFER_TYPES)[number]
export type PriceType = (typeof PRICE_TYPES)[number]
export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number]
export type EventLifecycleStatus = (typeof EVENT_LIFECYCLE_STATUSES)[number]
export type OfferLifecycleStatus = (typeof OFFER_LIFECYCLE_STATUSES)[number]
export type MascotPosture = (typeof MASCOT_POSTURES)[number]

export type ContentKind = 'article' | 'offer' | 'event'

function normalizeMascotInput(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function resolveMascotPosture(input: string): MascotPosture {
  const normalized = normalizeMascotInput(input)

  if (!normalized) return 'neutral'

  const direct = MASCOT_POSTURES.find(posture => posture === normalized)
  if (direct) return direct

  for (const posture of MASCOT_POSTURES) {
    const aliases = MASCOT_POSTURE_REGISTRY[posture].aliases
    if (aliases.some(alias => normalized === normalizeMascotInput(alias))) {
      return posture
    }
  }

  if (/\b(montr|point|indiqu|show|point)\w*\b/.test(normalized)) return 'pointing'
  if (/\b(salut|bonjour|hello|wave|accueil|greet)\w*\b/.test(normalized)) return 'waving'

  return 'neutral'
}

// ---------------------------------------------------------------------------
// Helpers de normalisation legacy → canonical
// ---------------------------------------------------------------------------

/**
 * Convertit une catégorie legacy (libre, avec accents, casse libre)
 * vers un Theme canonique. Retourne undefined si aucune correspondance.
 */
export function toTheme(raw: string): Theme | undefined {
  const normalized = raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // retire les accents
    .replace(/\s+/g, '-')
    .trim()

  // Correspondances directes
  if (THEMES.includes(normalized as Theme)) return normalized as Theme

  // Correspondances legacy connues
  const LEGACY_MAP: Record<string, Theme> = {
    productivite: 'productivite',
    productivity: 'productivite',
    'bien-etre': 'prendre-soin',
    'bien etre': 'prendre-soin',
    wellbeing: 'prendre-soin',
    sante: 'sante',
    health: 'sante',
    organisation: 'organisation',
    organization: 'organisation',
    creativite: 'creativite',
    creativity: 'creativite',
    numerique: 'numerique',
    digital: 'numerique',
    automatisation: 'automatisation',
    automation: 'automatisation',
    'no-code': 'automatisation',
    nocode: 'automatisation',
    ia: 'ai',
    intelligence: 'ai',
    'intelligence-artificielle': 'ai',
    freelance: 'freelance',
    notion: 'notion',
    social: 'prendre-soin',
  }

  return LEGACY_MAP[normalized]
}

/**
 * Convertit un tableau de catégories legacy vers des Themes canoniques.
 * Les valeurs sans correspondance sont silencieusement ignorées.
 */
export function toThemes(raws: string[]): Theme[] {
  return [...new Set(raws.map(toTheme).filter((t): t is Theme => t !== undefined))]
}

/**
 * Tronque un texte à maxLen caractères sans couper un mot.
 */
export function toExcerpt(text: string, maxLen = 160): string {
  if (text.length <= maxLen) return text
  const truncated = text.slice(0, maxLen)
  const lastSpace = truncated.lastIndexOf(' ')
  return (lastSpace > 0 ? truncated.slice(0, lastSpace) : truncated) + '…'
}
