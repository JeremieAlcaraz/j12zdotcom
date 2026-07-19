import { describe, expect, it } from 'bun:test'

import {
  isTelegramEventsRegistrationOutcome,
  notifyTelegramEventsRegistrationOutcomeSafely,
  shouldShowTelegramEventsPrompt,
} from './telegramEventsChannel.ts'

describe('Telegram Events post-registration prompt', () => {
  it.each(['registered', 'already_registered'])('recognizes %s as a successful registration outcome', outcome => {
    expect(isTelegramEventsRegistrationOutcome(outcome)).toBe(true)
    expect(shouldShowTelegramEventsPrompt({
      channelUrl: 'https://t.me/jeremie_events',
      registrationOutcome: outcome,
      dismissed: false,
    })).toBe(true)
  })

  it.each([null, 'declined', 'error', 'ticket_unavailable'])('does not open for %s', outcome => {
    expect(isTelegramEventsRegistrationOutcome(outcome)).toBe(false)
    expect(shouldShowTelegramEventsPrompt({
      channelUrl: 'https://t.me/jeremie_events',
      registrationOutcome: null,
      dismissed: false,
    })).toBe(false)
  })

  it('stays hidden when Telegram is not configured', () => {
    expect(shouldShowTelegramEventsPrompt({
      channelUrl: null,
      registrationOutcome: 'registered',
      dismissed: false,
    })).toBe(false)
  })

  it('stays hidden after the invitation is dismissed', () => {
    expect(shouldShowTelegramEventsPrompt({
      channelUrl: 'https://t.me/jeremie_events',
      registrationOutcome: 'already_registered',
      dismissed: true,
    })).toBe(false)
  })

  it('never turns an optional Telegram observer failure into a registration failure', () => {
    expect(() => notifyTelegramEventsRegistrationOutcomeSafely(() => {
      throw new Error('optional Telegram UI failed')
    }, 'registered')).not.toThrow()
  })
})
