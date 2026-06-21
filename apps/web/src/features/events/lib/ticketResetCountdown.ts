const MS_PER_DAY = 24 * 60 * 60 * 1000

export function getNextMonthlyTicketResetDate(from: Date = new Date()): Date {
  return new Date(from.getFullYear(), from.getMonth() + 1, 1)
}

export function getDaysUntilNextMonthlyTicketReset(from: Date = new Date()): number {
  const nextReset = getNextMonthlyTicketResetDate(from)
  const diffMs = nextReset.getTime() - from.getTime()

  return Math.max(1, Math.ceil(diffMs / MS_PER_DAY))
}

export function formatNextMonthlyTicketResetCountdown(from: Date = new Date()): string {
  const days = getDaysUntilNextMonthlyTicketReset(from)
  const unit = days === 1 ? 'jour' : 'jours'

  return `Prochain reset dans ${days} ${unit}.`
}
