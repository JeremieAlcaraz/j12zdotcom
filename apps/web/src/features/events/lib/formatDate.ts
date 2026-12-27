/**
 * Formate un eventDate ISO en string d'affichage lisible.
 * Ex: "2026-04-03T19:00:00+02:00" → "Jeu 3 Avr · 19h00"
 *
 * Important: Astro renders these React islands on the server before hydration.
 * Never use the host/browser local timezone here, otherwise production (UTC)
 * and the visitor browser (Europe/Paris) render different text and React throws
 * hydration error #418. Keep event cards pinned to the site's canonical timezone.
 */
const EVENT_TIME_ZONE = 'Europe/Paris'
const MONTHS = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc']

const eventDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  weekday: 'short',
  day: 'numeric',
  month: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function partValue(parts: Intl.DateTimeFormatPart[], type: Intl.DateTimeFormatPartTypes): string | undefined {
  return parts.find(part => part.type === type)?.value
}

function formatWeekday(value: string | undefined): string {
  const normalized = (value ?? '').replace('.', '').trim()
  if (!normalized) return ''
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

export function formatEventDate(eventDate: string): string {
  const date = new Date(eventDate)
  if (Number.isNaN(date.getTime())) return eventDate

  const parts = eventDateFormatter.formatToParts(date)
  const day = formatWeekday(partValue(parts, 'weekday'))
  const datePart = partValue(parts, 'day')
  const monthNumber = Number(partValue(parts, 'month'))
  const month = MONTHS[monthNumber - 1]
  const hours = partValue(parts, 'hour')
  const minutes = partValue(parts, 'minute')

  if (!day || !datePart || !month || !hours || !minutes) return eventDate
  return `${day} ${datePart} ${month} · ${hours}h${minutes}`
}

const longDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** Ex: "2026-08-27T12:30:00+02:00" → "27 août 2026" */
export function formatEventLongDate(eventDate: string): string {
  const date = new Date(eventDate)
  return Number.isNaN(date.getTime()) ? eventDate : longDateFormatter.format(date)
}
