/**
 * Content domain types — read model cross-content
 *
 * Ces types reflètent la table `content` SurrealDB (read model).
 * Ils ne contiennent pas les champs métier spécifiques (prix, date event, etc.)
 * qui restent dans les tables spécialisées et les frontmatters Astro.
 */

export type ContentKind = 'article' | 'offer' | 'event'

export type ContentStatus = 'draft' | 'published' | 'archived' | 'upcoming' | 'past'

export type ContentRecord = {
  /** Slug stable — identifiant unique dans la table content */
  id: string
  kind: ContentKind
  title: string
  excerpt: string | undefined
  themes: string[]
  status: ContentStatus
  format: string | undefined
  level: string | undefined   // articles uniquement
  mode: string | undefined    // events uniquement
  url: string
  image: string | undefined
  publishedAt: Date | undefined
  views: number
  syncedAt: Date
}

export type UpsertContentInput = Omit<ContentRecord, 'views' | 'syncedAt'>
