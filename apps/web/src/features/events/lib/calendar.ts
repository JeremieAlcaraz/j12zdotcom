type CalendarEventInput = {
  id: string
  title: string
  eventDate: string
  eventEndDate?: string
  location?: string
  excerpt?: string
}

type CalendarFeedInput = CalendarEventInput & {
  pageUrl: string
}

const EVENT_ORGANIZER_NAME = 'Jérémie Alcaraz'
const EVENT_ORGANIZER_EMAIL = 'no-reply@mail.jeremiealcaraz.com'

function toUtcStamp(date: Date): string {
  const yyyy = date.getUTCFullYear()
  const mm = String(date.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(date.getUTCDate()).padStart(2, '0')
  const hh = String(date.getUTCHours()).padStart(2, '0')
  const min = String(date.getUTCMinutes()).padStart(2, '0')
  const sec = String(date.getUTCSeconds()).padStart(2, '0')
  return `${yyyy}${mm}${dd}T${hh}${min}${sec}Z`
}

function escapeIcsValue(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n')
}

function resolveDateRange(event: CalendarEventInput): { start: Date; end: Date } | null {
  const start = new Date(event.eventDate)
  if (Number.isNaN(start.getTime())) return null

  const explicitEnd = event.eventEndDate ? new Date(event.eventEndDate) : null
  let end = explicitEnd && !Number.isNaN(explicitEnd.getTime()) ? explicitEnd : null

  if (!end || end.getTime() <= start.getTime()) {
    end = new Date(start.getTime() + 60 * 60 * 1000)
  }

  return { start, end }
}

export function buildGoogleCalendarUrl(event: CalendarEventInput, pageUrl: string): string | null {
  const range = resolveDateRange(event)
  if (!range) return null

  const details = [event.excerpt, pageUrl].filter(Boolean).join('\n\n')
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${toUtcStamp(range.start)}/${toUtcStamp(range.end)}`,
    details,
    location: event.location ?? '',
  })

  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function buildIcsEventLines(event: CalendarFeedInput, nowStamp: string): string[] | null {
  const range = resolveDateRange(event)
  if (!range) return null

  const uid = `${event.id}@events.jeremiealcaraz.com`
  const description = [event.excerpt, event.pageUrl].filter(Boolean).join('\n\n')

  return [
    'BEGIN:VEVENT',
    `UID:${escapeIcsValue(uid)}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toUtcStamp(range.start)}`,
    `DTEND:${toUtcStamp(range.end)}`,
    `SUMMARY:${escapeIcsValue(event.title)}`,
    `DESCRIPTION:${escapeIcsValue(description)}`,
    `LOCATION:${escapeIcsValue(event.location ?? '')}`,
    `URL:${escapeIcsValue(event.pageUrl)}`,
    `ORGANIZER;CN=${escapeIcsValue(EVENT_ORGANIZER_NAME)}:mailto:${EVENT_ORGANIZER_EMAIL}`,
    'END:VEVENT',
  ]
}

export function buildIcsContent(event: CalendarEventInput, pageUrl: string): string | null {
  const nowStamp = toUtcStamp(new Date())
  const eventLines = buildIcsEventLines({ ...event, pageUrl }, nowStamp)
  if (!eventLines) return null

  return buildIcsCalendarContent(eventLines)
}

export function buildIcsFeedContent(events: CalendarFeedInput[]): string {
  const nowStamp = toUtcStamp(new Date())
  const eventLines = events
    .map(event => buildIcsEventLines(event, nowStamp))
    .filter((lines): lines is string[] => lines !== null)
    .flat()

  return buildIcsCalendarContent(eventLines)
}

function buildIcsCalendarContent(eventLines: string[]): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//jeremiealcaraz.com//Events//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Jérémie Alcaraz — Events',
    'X-WR-CALDESC:Upcoming public events from jeremiealcaraz.com',
    'REFRESH-INTERVAL;VALUE=DURATION:PT1H',
    'X-PUBLISHED-TTL:PT1H',
    ...eventLines,
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
