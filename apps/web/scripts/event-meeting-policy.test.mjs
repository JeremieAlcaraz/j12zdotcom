import { describe, expect, it } from 'bun:test'

import { resolveEventMeetingPolicy } from './event-meeting-policy'

describe('event Meet policy', () => {
  it('defaults online events to open admission and automatic recording', () => {
    expect(resolveEventMeetingPolicy({ mode: 'en-ligne' })).toEqual({
      accessType: 'open',
      autoRecord: true,
    })
  })

  it.each(['open', 'trusted', 'restricted'])('preserves the explicit %s access type', accessType => {
    expect(resolveEventMeetingPolicy({
      mode: 'en-ligne',
      meeting: { accessType },
    }).accessType).toBe(accessType)
  })

  it('allows automatic recording to be disabled explicitly', () => {
    expect(resolveEventMeetingPolicy({
      mode: 'en-ligne',
      meeting: { autoRecord: false },
    })).toEqual({
      accessType: 'open',
      autoRecord: false,
    })
  })

  it('does not configure Meet for an in-person event', () => {
    expect(resolveEventMeetingPolicy({
      mode: 'presentiel',
      meeting: { accessType: 'open', autoRecord: true },
    })).toEqual({
      accessType: undefined,
      autoRecord: undefined,
    })
  })
})
