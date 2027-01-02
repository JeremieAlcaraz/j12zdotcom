import { describe, expect, it } from 'bun:test'
import { isPastEventResult, nextEvents, sortSearchResults } from './searchDocuments'

const now = new Date('2027-01-02T12:00:00+01:00')
const event = (id, eventDate, lifecycleStatus = 'upcoming') => ({ id, kind: 'event', eventDate, lifecycleStatus })

const article = { id: 'article', kind: 'article', eventDate: '', lifecycleStatus: '' }
const stale = event('juillet-2026', '2026-07-16T12:30:00+02:00')
const past = event('janvier-2025', '2025-01-21T14:00:00+01:00', 'past')
const january = event('janvier-2027', '2027-01-13T11:00:00+01:00')
const february = event('fevrier-2027', '2027-02-10T11:00:00+01:00')

const ids = documents => documents.map(({ id }) => id)

describe('search documents', () => {
  it('treats an event whose date is over as past, even when still marked upcoming', () => {
    expect(isPastEventResult(stale, now)).toBe(true)
    expect(isPastEventResult(january, now)).toBe(false)
    expect(isPastEventResult(article, now)).toBe(false)
  })

  it('puts upcoming events first, closest date first, without moving other results', () => {
    expect(ids(sortSearchResults([stale, article, february, past, january], now))).toEqual([
      'janvier-2027',
      'article',
      'fevrier-2027',
      'juillet-2026',
      'janvier-2025',
    ])
  })

  it('suggests only the next events', () => {
    expect(ids(nextEvents([stale, article, february, past, january], 3, now))).toEqual(['janvier-2027', 'fevrier-2027'])
  })
})
