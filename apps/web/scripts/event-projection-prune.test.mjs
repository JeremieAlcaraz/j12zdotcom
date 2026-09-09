import { describe, expect, it } from 'bun:test'

import { pruneStaleEventProjections } from './event-projection-prune'

describe('stale event projection pruning', () => {
  it('removes stale projections without external calls when reconciliation is disabled', async () => {
    const removed = []

    const result = await pruneStaleEventProjections({
      projectedEvents: [{ id: 'stale', eventCalendarEventId: 'google-1' }, { id: 'kept' }],
      selectedEventIds: ['kept'],
      removeProjection: async id => { removed.push(id) },
    })

    expect(removed).toEqual(['stale'])
    expect(result).toEqual({ deleted: ['stale'], failed: [] })
  })

  it('reconciles external meeting data before deleting the projection', async () => {
    const order = []

    const result = await pruneStaleEventProjections({
      projectedEvents: [{ id: 'stale', eventCalendarEventId: 'google-1' }],
      selectedEventIds: [],
      reconcileMeeting: async id => {
        order.push(`meeting:${id}`)
        return { ok: true }
      },
      removeProjection: async id => { order.push(`projection:${id}`) },
    })

    expect(order).toEqual(['meeting:stale', 'projection:stale'])
    expect(result.failed).toEqual([])
  })

  it('keeps the projection when external reconciliation fails', async () => {
    const removed = []

    const result = await pruneStaleEventProjections({
      projectedEvents: [{ id: 'stale', eventMeetingUrl: 'https://meet.google.test/abc' }],
      selectedEventIds: [],
      reconcileMeeting: async () => ({ ok: false, error: 'calendar unavailable' }),
      removeProjection: async id => { removed.push(id) },
    })

    expect(removed).toEqual([])
    expect(result).toEqual({
      deleted: [],
      failed: [{ id: 'stale', stage: 'meeting', error: 'calendar unavailable' }],
    })
  })

  it('does not call meeting reconciliation when a stale event has no meeting data', async () => {
    let meetingCalls = 0

    await pruneStaleEventProjections({
      projectedEvents: [{ id: 'stale' }],
      selectedEventIds: [],
      reconcileMeeting: async () => {
        meetingCalls += 1
        return { ok: true }
      },
      removeProjection: async () => {},
    })

    expect(meetingCalls).toBe(0)
  })
})
