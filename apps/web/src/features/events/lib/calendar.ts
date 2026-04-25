type CalendarEventInput = {
  id: string
  title: string
  eventDate: string
  eventEndDate?: string
  location?: string
  excerpt?: string
}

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

export function buildIcsContent(event: CalendarEventInput, pageUrl: string): string | null {
  const range = resolveDateRange(event)
  if (!range) return null

  const nowStamp = toUtcStamp(new Date())
  const uid = `${event.id}@events.jeremiealcaraz.com`
  const description = [event.excerpt, pageUrl].filter(Boolean).join('\n\n')

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//jeremiealcaraz.com//Events//FR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${escapeIcsValue(uid)}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toUtcStamp(range.start)}`,
    `DTEND:${toUtcStamp(range.end)}`,
    `SUMMARY:${escapeIcsValue(event.title)}`,
    `DESCRIPTION:${escapeIcsValue(description)}`,
    `LOCATION:${escapeIcsValue(event.location ?? '')}`,
    `URL:${escapeIcsValue(pageUrl)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n')
}
