import type { RelatedEvent } from '../model/types'

const MAX_RELATED = 2
/** Un événement est passé deux heures après son début. */
const PAST_AFTER_MS = 2 * 60 * 60 * 1000

export function isEventOver(eventDate: string, now: number): boolean {
  return now > new Date(eventDate).getTime() + PAST_AFTER_MS
}

export interface RelatedGroup {
  title: string
  events: RelatedEvent[]
}

/** Les prochains après celui-ci ; à défaut les autres à venir, puis les replays. Choisi à l'affichage : la page est statique. */
export function pickRelatedEvents(
  { eventDate, upcoming, replays }: { eventDate: string; upcoming: RelatedEvent[]; replays: RelatedEvent[] },
  now: number,
): RelatedGroup {
  const coming = upcoming.filter(event => !isEventOver(event.eventDate, now))
  const next = isEventOver(eventDate, now) ? coming : coming.filter(event => new Date(event.eventDate) > new Date(eventDate))
  const pick = (title: string, events: RelatedEvent[]) => ({ title, events: events.slice(0, MAX_RELATED) })

  if (next.length > 0) {
    if (isEventOver(eventDate, now)) return pick('Les prochains ateliers', next)
    return pick(next.length > 1 ? 'Les deux suivants' : 'Le suivant', next)
  }
  return coming.length > 0 ? pick('Les autres ateliers', coming) : pick('À revoir quand tu veux', replays)
}
