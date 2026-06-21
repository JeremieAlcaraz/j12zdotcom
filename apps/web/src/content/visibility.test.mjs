import { describe, expect, it } from 'bun:test'
import { isPastEvent } from './visibility.ts'

describe('event visibility', () => {
  it('treats stale upcoming events as past when their event date is beyond the grace window', () => {
    expect(
      isPastEvent({
        lifecycleStatus: 'upcoming',
        eventDate: '2026-06-18T12:30:00+02:00',
        now: new Date('2026-06-21T12:00:00+02:00'),
      }),
    ).toBe(true)
  })

  it('keeps future upcoming events out of the past list', () => {
    expect(
      isPastEvent({
        lifecycleStatus: 'upcoming',
        eventDate: '2026-07-16T12:30:00+02:00',
        now: new Date('2026-06-21T12:00:00+02:00'),
      }),
    ).toBe(false)
  })

  it('keeps events upcoming during the two-hour grace window after start', () => {
    expect(
      isPastEvent({
        lifecycleStatus: 'upcoming',
        eventDate: '2026-06-21T12:30:00+02:00',
        now: new Date('2026-06-21T14:29:00+02:00'),
      }),
    ).toBe(false)
  })

  it('marks events past after the two-hour grace window', () => {
    expect(
      isPastEvent({
        lifecycleStatus: 'upcoming',
        eventDate: '2026-06-21T12:30:00+02:00',
        now: new Date('2026-06-21T14:31:00+02:00'),
      }),
    ).toBe(true)
  })

  it('keeps explicit past status authoritative', () => {
    expect(
      isPastEvent({
        lifecycleStatus: 'past',
        eventDate: '2026-07-16T12:30:00+02:00',
        now: new Date('2026-06-21T12:00:00+02:00'),
      }),
    ).toBe(true)
  })

  it('keeps invalid or missing dates safe and non-past by default', () => {
    expect(isPastEvent({ lifecycleStatus: 'upcoming', eventDate: 'not-a-date' })).toBe(false)
    expect(isPastEvent({ lifecycleStatus: 'upcoming' })).toBe(false)
  })
})
