export const TELEGRAM_EVENTS_CHANNEL_URL_ENV = "PUBLIC_TELEGRAM_EVENTS_CHANNEL_URL"
export const LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV = "TELEGRAM_EVENTS_CHANNEL_URL"

type EnvLike = Record<string, string | undefined>

export type TelegramEventsChannelConfig = {
  url: string | null
  configured: boolean
}

function normalizeOptionalUrl(value: string | undefined): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null

  let parsed: URL
  try {
    parsed = new URL(trimmed)
  } catch {
    throw new Error(`[telegram-events] ${TELEGRAM_EVENTS_CHANNEL_URL_ENV} must be a valid absolute URL`)
  }

  if (parsed.protocol !== "https:") {
    throw new Error(`[telegram-events] ${TELEGRAM_EVENTS_CHANNEL_URL_ENV} must use https`)
  }

  return parsed.toString()
}

export function getTelegramEventsChannelUrl(env: EnvLike): string | null {
  return normalizeOptionalUrl(
    env[TELEGRAM_EVENTS_CHANNEL_URL_ENV] ?? env[LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV],
  )
}

export function getTelegramEventsChannelConfig(env: EnvLike): TelegramEventsChannelConfig {
  const url = getTelegramEventsChannelUrl(env)

  return {
    url,
    configured: url !== null,
  }
}
