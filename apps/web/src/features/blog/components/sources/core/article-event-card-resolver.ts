import type { CollectionEntry } from 'astro:content'
import { isPastEvent } from '@/content/visibility'
import { formatEventDate } from '@/features/events/lib/formatDate'
import type { ArticleEventCardEvent } from './article-event-card'

type EventResolverContext = {
  eventEntries: CollectionEntry<'events'>[]
  canRender: (entry: CollectionEntry<'events'>) => boolean
  now?: Date
}

type ResolveArticleEventCardOptions = EventResolverContext & {
  eventSlug: string
}

type ResolveArticleEventCardsOptions = EventResolverContext & {
  eventSlugs: string[]
}

export function resolveArticleEventCard({
  eventSlug,
  eventEntries,
  canRender,
  now,
}: ResolveArticleEventCardOptions): ArticleEventCardEvent {
  const normalizedSlug = eventSlug?.trim()
  if (!normalizedSlug) {
    throw new Error('[ArticleEventCard] The eventSlug prop is required.')
  }

  const eventEntry = eventEntries.find(entry => entry.id === normalizedSlug)
  if (!eventEntry) {
    throw new Error(`[ArticleEventCard] Unknown event slug: ${normalizedSlug}`)
  }

  if (!canRender(eventEntry)) {
    throw new Error(`[ArticleEventCard] Event is not available in this content mirror: ${normalizedSlug}`)
  }

  return {
    id: eventEntry.id,
    title: eventEntry.data.title,
    eventDate: eventEntry.data.eventDate,
    eventDateLabel: formatEventDate(eventEntry.data.eventDate),
    location: eventEntry.data.location,
    image: eventEntry.data.image?.trim() || '/og-image.jpg',
    excerpt: eventEntry.data.excerpt?.trim(),
    replayUrl: eventEntry.data.replayUrl,
    isPast: isPastEvent({
      lifecycleStatus: eventEntry.data.lifecycleStatus,
      eventDate: eventEntry.data.eventDate,
      now,
    }),
  }
}

function eventTimestamp(event: ArticleEventCardEvent): number {
  const timestamp = new Date(event.eventDate).getTime()
  return Number.isNaN(timestamp) ? 0 : timestamp
}

export function sortArticleEventCards(events: ArticleEventCardEvent[]): ArticleEventCardEvent[] {
  const upcoming = events
    .filter(event => !event.isPast)
    .sort((a, b) => eventTimestamp(a) - eventTimestamp(b))
  const past = events
    .filter(event => event.isPast)
    .sort((a, b) => eventTimestamp(b) - eventTimestamp(a))

  return [...upcoming, ...past]
}

export function resolveArticleEventCards({
  eventSlugs,
  eventEntries,
  canRender,
  now,
}: ResolveArticleEventCardsOptions): ArticleEventCardEvent[] {
  if (!Array.isArray(eventSlugs)) {
    throw new Error('[ArticleRelatedEvents] The eventSlugs prop must be an array.')
  }

  if (eventSlugs.length === 0) return []

  const normalizedSlugs = eventSlugs.map(slug => typeof slug === 'string' ? slug.trim() : '')
  if (normalizedSlugs.some(slug => !slug)) {
    throw new Error('[ArticleRelatedEvents] Event slugs must be non-empty strings.')
  }

  const duplicateSlugs = normalizedSlugs.filter((slug, index) => normalizedSlugs.indexOf(slug) !== index)
  if (duplicateSlugs.length > 0) {
    throw new Error(`[ArticleRelatedEvents] Duplicate event slug: ${duplicateSlugs[0]}`)
  }

  return sortArticleEventCards(normalizedSlugs.map(eventSlug => resolveArticleEventCard({
    eventSlug,
    eventEntries,
    canRender,
    now,
  })))
}
