import { describe, expect, test } from "bun:test"

import {
  getTelegramEventsChannelConfig,
  getTelegramEventsChannelUrl,
  LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV,
  TELEGRAM_EVENTS_CHANNEL_URL_ENV,
} from "../src/telegram-events"

describe("Telegram Events channel configuration", () => {
  test("is safely disabled when the URL is absent or blank", () => {
    expect(getTelegramEventsChannelUrl({})).toBeNull()
    expect(getTelegramEventsChannelConfig({}).configured).toBe(false)
    expect(getTelegramEventsChannelUrl({ [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "   " })).toBeNull()
  })

  test("normalizes the public Telegram URL", () => {
    expect(getTelegramEventsChannelUrl({
      [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: " https://t.me/jeremie_events ",
    })).toBe("https://t.me/jeremie_events")
  })

  test("keeps the legacy variable as a temporary fallback", () => {
    expect(getTelegramEventsChannelUrl({
      [LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "https://t.me/+invite-code",
    })).toBe("https://t.me/+invite-code")
  })

  test("the canonical public variable takes precedence over the legacy fallback", () => {
    expect(getTelegramEventsChannelUrl({
      [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "https://t.me/canonical",
      [LEGACY_TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "https://t.me/legacy",
    })).toBe("https://t.me/canonical")
  })

  test.each([
    ["not a url", "valid absolute URL"],
    ["http://t.me/jeremie_events", "must use https"],
    ["https://example.com/jeremie_events", "official Telegram host"],
    ["https://user:password@t.me/jeremie_events", "must not contain credentials"],
  ])("rejects unsafe configuration %s", (value, expectedMessage) => {
    expect(() => getTelegramEventsChannelUrl({
      [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: value,
    })).toThrow(expectedMessage)
  })
})
