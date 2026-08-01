/**
 * Content domain types — read model cross-content
 *
 * Ces types reflètent la table `content` SurrealDB (read model).
 * Ils contiennent les champs communs et les champs spécifiques typés v2
 * (article_*, offer_*, event_*) en option.
 */

export type ContentKind = 'article' | 'offer' | 'event'

export type EditorialStatus = 'dev' | 'draft' | 'review' | 'published'
export type LifecycleStatus = 'upcoming' | 'past' | 'archived' | 'active'

export type ContentSource = 'astro' | 'notion' | 'admin' | string

export type ContentRecord = {
  /** Slug stable — identifiant unique dans la table content */
  id: string
  /** Redondant avec id dans la plupart des cas, utile pour migration/backfill */
  slug: string | undefined
  kind: ContentKind
  title: string
  excerpt: string | undefined
  themes: string[]
  // Canonical split status model
  editorialStatus?: EditorialStatus | undefined
  lifecycleStatus?: LifecycleStatus | undefined
  format: string | undefined
  level: string | undefined   // articles uniquement
  mode: string | undefined    // events uniquement
  url: string
  image: string | undefined
  publishedAt: Date | undefined

  // Champs spécifiques typés (v2)
  articleLevel: string | undefined
  articleReadingTimeMin: number | undefined
  offerPriceCents: number | undefined
  offerCurrency: string | undefined
  offerCtaUrl: string | undefined
  offerCtaLabel: string | undefined
  eventStartAt: Date | undefined
  eventEndAt: Date | undefined
  eventLocation: string | undefined
  eventCapacity: number | undefined
  eventMeetingProvider: string | undefined
  eventMeetingUrl: string | undefined
  eventCalendarEventId: string | undefined
  eventMeetingFallbackUntil: Date | undefined
  eventMeetingAccessType?: 'open' | 'trusted' | 'restricted' | undefined
  eventMeetingAutoRecord?: boolean | undefined
  eventMeetingAssistantEnabled?: boolean | undefined
  eventMeetingAssistantProvider?: string | undefined

  // Métadonnées techniques
  createdAt: Date | undefined
  updatedAt: Date | undefined
  source: ContentSource | undefined
  version: number | undefined
  meta: Record<string, unknown> | undefined

  views: number
  syncedAt: Date
}

export type UpsertContentInput = Omit<ContentRecord, 'views' | 'syncedAt'>

export {
  ContentUpsertSchema,
  ArticleContentSchema,
  OfferContentSchema,
  EventContentSchema,
  EditorialStatusSchema,
  LifecycleStatusSchema,
} from "./content.schemas"
