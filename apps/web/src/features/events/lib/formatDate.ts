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

const calendarDayFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
})

/** Le jour à Paris, avec le mois compté à partir de 0 comme dans `Date`. */
export function getParisDay(date: number | string): { year: number; month: number; day: number } | null {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return null

  const parts = calendarDayFormatter.formatToParts(value)
  return {
    year: Number(partValue(parts, 'year')),
    month: Number(partValue(parts, 'month')) - 1,
    day: Number(partValue(parts, 'day')),
  }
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

const mediumDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})

/** Ex: "2026-09-10T12:30:00+02:00" → "10 sept. 2026" */
export function formatEventMediumDate(eventDate: string): string {
  const date = new Date(eventDate)
  return Number.isNaN(date.getTime()) ? eventDate : mediumDateFormatter.format(date)
}

const todayFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

/** Ex: "samedi 2 janvier", à Paris. */
export function formatToday(now: number): string {
  return todayFormatter.format(now)
}

const ticketDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  timeZone: EVENT_TIME_ZONE,
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
})

export interface EventTicketDate {
  weekday: string
  day: string
  month: string
  year: string
  hours: string
}

function formatHour(parts: Intl.DateTimeFormatPart[]): string {
  const minutes = partValue(parts, 'minute')
  return `${Number(partValue(parts, 'hour'))}\u00a0h${minutes && minutes !== '00' ? `\u00a0${minutes}` : ''}`
}

/** Ex: { weekday: 'Mercredi', day: '13', month: 'janvier', year: '2027', hours: '11 h à 12 h' }, heure de Paris. */
export function getEventTicketDate(eventDate: string, eventEndDate?: string): EventTicketDate | null {
  const start = new Date(eventDate)
  if (Number.isNaN(start.getTime())) return null

  const parts = ticketDateFormatter.formatToParts(start)
  const end = eventEndDate ? new Date(eventEndDate) : null
  const endHour = end && !Number.isNaN(end.getTime()) ? formatHour(ticketDateFormatter.formatToParts(end)) : null
  return {
    weekday: formatWeekday(partValue(parts, 'weekday')),
    day: partValue(parts, 'day') ?? '',
    month: partValue(parts, 'month') ?? '',
    year: partValue(parts, 'year') ?? '',
    hours: endHour ? `${formatHour(parts)} à ${endHour}` : formatHour(parts),
  }
}

/** Ex: "2027-02-10T11:00:00+01:00" → "Mer. 10 février, 11 h" */
export function formatEventShortDate(eventDate: string): string {
  const date = getEventTicketDate(eventDate)
  return date ? `${date.weekday.slice(0, 3)}. ${date.day} ${date.month}, ${date.hours}` : eventDate
}
