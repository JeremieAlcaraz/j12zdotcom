import { describe, expect, it } from 'bun:test'
import {
  formatNextMonthlyTicketResetCountdown,
  getDaysUntilNextMonthlyTicketReset,
  getNextMonthlyTicketResetDate,
} from './ticketResetCountdown.ts'

describe('ticket reset countdown', () => {
  it('targets the first day of the next month', () => {
    expect(getNextMonthlyTicketResetDate(new Date(2026, 5, 19, 11, 52)).toISOString()).toBe(
      new Date(2026, 6, 1).toISOString(),
    )
  })

  it('rounds partial days up for a reassuring countdown', () => {
    expect(getDaysUntilNextMonthlyTicketReset(new Date(2026, 5, 19, 12))).toBe(12)
  })

  it('handles the last day of a month', () => {
    expect(getDaysUntilNextMonthlyTicketReset(new Date(2026, 5, 30, 10))).toBe(1)
    expect(formatNextMonthlyTicketResetCountdown(new Date(2026, 5, 30, 10))).toBe('Prochain reset dans 1 jour.')
  })

  it('handles the December to January rollover', () => {
    expect(getNextMonthlyTicketResetDate(new Date(2026, 11, 27, 9)).toISOString()).toBe(
      new Date(2027, 0, 1).toISOString(),
    )
    expect(formatNextMonthlyTicketResetCountdown(new Date(2026, 11, 27, 9))).toBe('Prochain reset dans 5 jours.')
  })
})
