export type EventRegistrationOutcome = 'registered' | 'already_registered'

export function isEventRegistrationOutcome(value: string | null): value is EventRegistrationOutcome {
  return value === 'registered' || value === 'already_registered'
}

export function notifyEventRegistrationOutcomeSafely(
  observer: ((outcome: EventRegistrationOutcome) => void) | undefined,
  outcome: EventRegistrationOutcome,
) {
  try {
    observer?.(outcome)
  } catch {
    // Confirmation UI is optional and must never turn a successful registration into a failure.
  }
}
