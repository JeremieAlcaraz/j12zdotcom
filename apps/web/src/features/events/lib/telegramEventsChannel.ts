import { getTelegramEventsChannelConfig } from '@jeremie/shared/telegram-events'

export type TelegramEventsRegistrationOutcome = 'registered' | 'already_registered'

export function getWebTelegramEventsChannelConfig(env: ImportMetaEnv = import.meta.env) {
  return getTelegramEventsChannelConfig(env)
}

export function isTelegramEventsRegistrationOutcome(value: string | null): value is TelegramEventsRegistrationOutcome {
  return value === 'registered' || value === 'already_registered'
}

export function shouldShowTelegramEventsPrompt(input: {
  channelUrl?: string | null
  registrationOutcome?: TelegramEventsRegistrationOutcome | null
  dismissed: boolean
}) {
  return Boolean(input.channelUrl?.trim() && input.registrationOutcome && !input.dismissed)
}

export function notifyTelegramEventsRegistrationOutcomeSafely(
  observer: ((outcome: TelegramEventsRegistrationOutcome) => void) | undefined,
  outcome: TelegramEventsRegistrationOutcome,
) {
  try {
    observer?.(outcome)
  } catch {
    // Telegram is an optional post-registration enhancement and must never alter join success.
  }
}
