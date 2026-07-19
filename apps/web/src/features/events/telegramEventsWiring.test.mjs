import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'bun:test'

const eventPagePath = new URL('../../pages/events/[slug].astro', import.meta.url)
const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)

describe('Telegram Events SSR and hydration wiring', () => {
  it('resolves the canonical config during Astro SSR and forwards it to the hydrated event view', async () => {
    const source = await readFile(eventPagePath, 'utf8')

    expect(source).toContain("getWebTelegramEventsChannelConfig().url")
    expect(source).toMatch(/<EventDetailView\s+client:load[^>]+telegramEventsChannelUrl=\{telegramEventsChannelUrl\}/s)
  })

  it('forwards the hydrated URL to both persistent and post-registration CTA variants', async () => {
    const source = await readFile(eventDetailPath, 'utf8')

    expect(source).toContain('telegramEventsChannelUrl={telegramEventsChannelUrl}')
    expect(source).toContain('variant="minimal"')
    expect(source).toContain('variant="standard"')
    expect(source).toContain('notifyTelegramEventsRegistrationOutcomeSafely')
    expect(source).toContain("'registered'")
    expect(source).toContain("'already_registered'")
  })
})
