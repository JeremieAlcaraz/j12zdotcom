import {
  getTelegramEventsChannelConfig,
  getTelegramEventsChannelUrl,
  TELEGRAM_EVENTS_CHANNEL_URL_ENV,
} from "../src/telegram-events"

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

assert(getTelegramEventsChannelUrl({}) === null, "missing URL should be a safe null")
assert(getTelegramEventsChannelConfig({}).configured === false, "missing URL should mark config as disabled")

const publicUrl = getTelegramEventsChannelUrl({
  [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: " https://t.me/j12z_events ",
})
assert(publicUrl === "https://t.me/j12z_events", `unexpected normalized public URL: ${publicUrl}`)

const legacyUrl = getTelegramEventsChannelUrl({
  TELEGRAM_EVENTS_CHANNEL_URL: "https://t.me/+invite-code",
})
assert(legacyUrl === "https://t.me/+invite-code", `unexpected normalized legacy URL: ${legacyUrl}`)

try {
  getTelegramEventsChannelUrl({ [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "http://t.me/j12z_events" })
  throw new Error("expected non-https URL to fail")
} catch (error) {
  assert(error instanceof Error && error.message.includes("must use https"), "non-https URL should fail explicitly")
}

try {
  getTelegramEventsChannelUrl({ [TELEGRAM_EVENTS_CHANNEL_URL_ENV]: "not a url" })
  throw new Error("expected invalid URL to fail")
} catch (error) {
  assert(error instanceof Error && error.message.includes("valid absolute URL"), "invalid URL should fail explicitly")
}

console.log("telegram events channel config tests: ok")
