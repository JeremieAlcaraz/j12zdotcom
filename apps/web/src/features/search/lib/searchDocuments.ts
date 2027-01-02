import type { PageTone } from '@shared/types/pageTone'
import { isPastEvent } from '../../../content/visibility'

/** Une entrée de /search-index.json */
export type SearchDocument = {
  id: string
  title: string
  excerpt: string
  kind: string
  themes: string[]
  url: string
  lifecycleStatus: string
  eventDate: string
  image: string
  /** Fond du dessin. Vide : `image` est une couverture, sans fond à ajouter. */
  tone: PageTone | ''
}

export const KIND_LABEL: Record<string, string> = {
  article: 'Articles',
  offer: 'Ressources',
  event: 'Ateliers',
}

export const KIND_ORDER = ['article', 'offer', 'event']

const eventDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

/** « 13 janvier 2027 », ou null hors ateliers. */
export function formatEventSearchDate(item: Pick<SearchDocument, 'kind' | 'eventDate'>) {
  if (item.kind !== 'event' || !item.eventDate) return null

  const date = new Date(item.eventDate)
  if (Number.isNaN(date.getTime())) return null

  return eventDateFormatter.format(date)
}

type EventFields = Pick<SearchDocument, 'kind' | 'lifecycleStatus' | 'eventDate'>

/** La date compte autant que le statut : un atelier passé peut rester noté « upcoming ». */
export function isPastEventResult(item: EventFields, now = new Date()) {
  return (
    item.kind === 'event' &&
    isPastEvent({
      lifecycleStatus: item.lifecycleStatus === 'past' ? 'past' : undefined,
      eventDate: item.eventDate,
      now,
    })
  )
}

function eventTime(item: EventFields) {
  const time = Date.parse(item.eventDate)
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time
}

const byDate = (a: SearchDocument, b: SearchDocument) => {
  const [timeA, timeB] = [eventTime(a), eventTime(b)]
  return timeA === timeB ? 0 : timeA - timeB
}

/** Les ateliers à venir d'abord, du plus proche au plus lointain. Articles et offres gardent leur place. */
export function sortSearchResults(documents: SearchDocument[], now = new Date()) {
  const events = documents.filter(item => item.kind === 'event')
  const sortedEvents = [
    ...events.filter(item => !isPastEventResult(item, now)).sort(byDate),
    ...events.filter(item => isPastEventResult(item, now)),
  ]

  return documents.map(item => (item.kind === 'event' ? sortedEvents.shift()! : item))
}

export function nextEvents(documents: SearchDocument[], limit: number, now = new Date()) {
  return documents
    .filter(item => item.kind === 'event' && item.eventDate && !isPastEventResult(item, now))
    .sort(byDate)
    .slice(0, limit)
}
