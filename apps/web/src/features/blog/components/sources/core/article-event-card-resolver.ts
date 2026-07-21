import type { CollectionEntry } from 'astro:content'
import { isPastEvent } from '@/content/visibility'
import { formatEventDate } from '@/features/events/lib/formatDate'
import type { ArticleEventCardEvent } from './article-event-card'

type ResolveArticleEventCardOptions = {
  eventSlug: string
  eventEntries: CollectionEntry<'events'>[]
  canRender: (entry: CollectionEntry<'events'>) => boolean
  now?: Date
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
