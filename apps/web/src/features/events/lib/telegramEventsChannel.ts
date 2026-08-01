import { getTelegramEventsChannelConfig } from '@jeremie/shared/telegram-events'

export function getWebTelegramEventsChannelConfig(env: ImportMetaEnv = import.meta.env) {
  return getTelegramEventsChannelConfig(env)
}
