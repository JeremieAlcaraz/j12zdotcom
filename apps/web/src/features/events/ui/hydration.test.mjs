import React from 'react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, setSystemTime } from 'bun:test'

import CalendarView from './CalendarView.tsx'
import EventDetailView from './EventDetailView.tsx'
import EventsPastSection from './EventsPastSection.tsx'

const initialTimeZone = process.env.TZ

afterEach(() => {
  setSystemTime()
  process.env.TZ = initialTimeZone ?? 'UTC'
})

const renderAt = (date, timeZone, element) => {
  process.env.TZ = timeZone
  setSystemTime(new Date(date))
  return renderToString(element)
}

/** React exige que le premier rendu du navigateur soit identique au HTML du build. */
const expectSameFirstRender = (builtOn, createElement) => {
  const element = createElement(new Date(builtOn).getTime())
  const html = renderAt(builtOn, 'UTC', element)

  for (const [visitedOn, timeZone] of [
    [builtOn, 'Pacific/Kiritimati'],
    [builtOn, 'America/Los_Angeles'],
    ['2026-10-05T10:00:00Z', 'Europe/Paris'],
    ['2027-02-15T10:00:00Z', 'America/New_York'],
  ]) {
    expect(renderAt(visitedOn, timeZone, element) === html, `${visitedOn}, ${timeZone}`).toBe(true)
  }
  return html
}

const workshop = {
  id: 'atelier-test',
  title: 'Atelier test',
  eventDate: '2026-09-10T00:30:00+02:00',
  eventEndDate: '2026-09-10T01:30:00+02:00',
  location: 'En ligne',
  image: '/og-image.jpg',
  excerpt: 'Un atelier',
  host: { name: 'Jérémie Alcaraz' },
}

describe('premier rendu des pages d’ateliers', () => {
  it('garde l’état et l’année du build sur la fiche', () => {
    const create = builtAt => React.createElement(EventDetailView, { event: workshop, body: 'Texte', builtAt })

    expect(expectSameFirstRender('2026-09-01T10:00:00Z', create)).not.toContain('Événement terminé')
    expect(expectSameFirstRender('2026-12-31T22:30:00Z', create)).not.toContain(' 2026</em>')
    // Déjà 2027 à Paris, encore 2026 en UTC.
    expect(expectSameFirstRender('2026-12-31T23:30:00Z', create)).toContain(' 2026</em>')
  })

  it('garde la mention du replay dans la liste des ateliers passés', () => {
    const create = builtAt => React.createElement(EventsPastSection, { pastEvents: [workshop], builtAt })

    expect(expectSameFirstRender('2026-09-12T10:00:00Z', create)).toContain('Replay bientôt disponible')
  })

  it('garde le jour du build, à Paris, sur le chemin des ateliers', () => {
    const next = { ...workshop, hasReplay: false }
    const create = builtAt => React.createElement(CalendarView, { workshops: [next], feedUrl: 'https://exemple.test/events.ics', builtAt })

    expect(expectSameFirstRender('2026-09-01T10:00:00Z', create)).toContain('mardi 1 septembre')
    // Le 9 en UTC, déjà le 10 à Paris.
    const sameDay = expectSameFirstRender('2026-09-09T22:10:00Z', create)
    expect(sameDay).toContain('jeudi 10 septembre')
    expect(sameDay).toContain('aujourd’hui')
    expect(expectSameFirstRender('2026-09-12T10:00:00Z', create)).toContain('De nouvelles étapes arrivent <!-- -->bientôt')
  })
})
