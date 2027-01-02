import { describe, expect, it } from 'bun:test'

import { buildFeedSubscriptionLinks, buildGoogleCalendarIntentUrl, buildGoogleCalendarUrl } from './calendar.ts'

const event = {
  id: 'atelier-calendrier',
  title: 'Atelier calendrier & café',
  eventDate: '2026-09-15T09:30:00.000Z',
  eventEndDate: '2026-09-15T10:45:00.000Z',
  location: 'Paris, France',
  excerpt: 'Un atelier pour tout comprendre.',
}

const pageUrl = 'https://jeremiealcaraz.com/events/atelier-calendrier'

describe('Google Calendar Android intent URL', () => {
  it('targets the Google Calendar app and keeps the web link as a fallback', () => {
    const fallbackUrl = buildGoogleCalendarUrl(event, pageUrl)
    const intentUrl = buildGoogleCalendarIntentUrl(event, pageUrl)

    expect(fallbackUrl).not.toBeNull()
    expect(intentUrl).toBe(
      `intent://calendar.google.com/calendar/render?${fallbackUrl.split('?')[1]}#Intent;scheme=https;package=com.google.android.calendar;S.browser_fallback_url=${encodeURIComponent(fallbackUrl)};end`,
    )

    const [intentTarget] = intentUrl.split('#Intent')
    const eventParams = new URL(intentTarget.replace(/^intent:/, 'https:')).searchParams
    expect(eventParams.get('action')).toBe('TEMPLATE')
    expect(eventParams.get('text')).toBe(event.title)
    expect(eventParams.get('dates')).toBe('20260915T093000Z/20260915T104500Z')
    expect(eventParams.get('details')).toBe(`${event.excerpt}\n\n${pageUrl}`)
    expect(eventParams.get('location')).toBe(event.location)
  })

  it('does not generate a link for an invalid event date', () => {
    const invalidEvent = { ...event, eventDate: 'not-a-date' }

    expect(buildGoogleCalendarIntentUrl(invalidEvent, pageUrl)).toBeNull()
  })
})

describe('abonnement au flux', () => {
  it('donne un lien à chaque agenda', () => {
    const feedUrl = 'https://jeremiealcaraz.com/events.ics'
    const links = buildFeedSubscriptionLinks(feedUrl)

    expect(new URL(links.google).searchParams.get('cid')).toBe('webcal://jeremiealcaraz.com/events.ics')
    expect(links.apple).toBe('webcal://jeremiealcaraz.com/events.ics')
    expect(new URL(links.outlook).searchParams.get('url')).toBe(feedUrl)
  })
})
