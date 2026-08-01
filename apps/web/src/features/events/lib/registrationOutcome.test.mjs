import { describe, expect, it } from 'bun:test'

import {
  isEventRegistrationOutcome,
  notifyEventRegistrationOutcomeSafely,
} from './registrationOutcome.ts'

describe('event registration outcome', () => {
  it.each(['registered', 'already_registered'])('recognizes %s as a registration outcome', outcome => {
    expect(isEventRegistrationOutcome(outcome)).toBe(true)
  })

  it.each([null, 'declined', 'error', 'ticket_unavailable', 'event_ended'])('rejects %s', outcome => {
    expect(isEventRegistrationOutcome(outcome)).toBe(false)
  })

  it('never turns an optional confirmation observer failure into a registration failure', () => {
    expect(() => notifyEventRegistrationOutcomeSafely(() => {
      throw new Error('optional confirmation UI failed')
    }, 'registered')).not.toThrow()
  })
})
