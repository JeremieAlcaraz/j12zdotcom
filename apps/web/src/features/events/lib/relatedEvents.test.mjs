import { describe, expect, test } from 'bun:test'
import { pickRelatedEvents } from './relatedEvents'

const at = (id, eventDate) => ({ id, eventDate })
const upcoming = [at('jan', '2027-01-13T11:00:00+01:00'), at('feb', '2027-02-10T11:00:00+01:00')]
const replays = [at('old', '2026-08-27T12:30:00+02:00')]
const ids = (eventDate, now, list = upcoming) => {
  const { title, events } = pickRelatedEvents({ eventDate, upcoming: list, replays }, new Date(now).getTime())
  return [title, ...events.map(event => event.id)]
}

describe('related events, chosen when the page is read', () => {
  test('follow the calendar without a new publication', () => {
    const past = '2026-08-27T12:30:00+02:00'
    expect(ids(past, '2027-01-13T12:59:00+01:00')).toEqual(['Les prochains ateliers', 'jan', 'feb'])
    expect(ids(past, '2027-01-13T13:01:00+01:00')).toEqual(['Les prochains ateliers', 'feb'])
    expect(ids(past, '2027-03-01T10:00:00+01:00')).toEqual(['À revoir quand tu veux', 'old'])
  })

  test('show what comes after an upcoming event, or the others', () => {
    expect(ids('2027-01-20T11:00:00+01:00', '2027-01-01T10:00:00+01:00')).toEqual(['Le suivant', 'feb'])
    expect(ids('2027-03-10T11:00:00+01:00', '2027-01-01T10:00:00+01:00')).toEqual(['Les autres ateliers', 'jan', 'feb'])
  })
})
