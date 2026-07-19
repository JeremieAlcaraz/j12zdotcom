export const TELEGRAM_EVENTS_CHANNEL_URL_ENV = "PUBLIC_TELEGRAM_EVENTS_CHANNEL_URL"
export const LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV = "TELEGRAM_EVENTS_CHANNEL_URL"

const ALLOWED_TELEGRAM_HOSTS = new Set(["t.me", "telegram.me", "www.telegram.me"])

type EnvLike = Record<string, string | undefined>

export type TelegramEventsChannelConfig = {
  url: string | null
  configured: boolean
}

function normalizeOptionalTelegramUrl(value: string | undefined): string | null {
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

  if (!ALLOWED_TELEGRAM_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error(`[telegram-events] ${TELEGRAM_EVENTS_CHANNEL_URL_ENV} must use an official Telegram host`)
  }

  if (parsed.username || parsed.password) {
    throw new Error(`[telegram-events] ${TELEGRAM_EVENTS_CHANNEL_URL_ENV} must not contain credentials`)
  }

  return parsed.toString()
}

export function getTelegramEventsChannelUrl(env: EnvLike): string | null {
  return normalizeOptionalTelegramUrl(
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
