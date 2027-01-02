import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'bun:test'

const eventPagePath = new URL('../../pages/events/[slug].astro', import.meta.url)
const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)

describe('event registration confirmation wiring', () => {
  it('does not forward Telegram configuration to the hydrated event view', async () => {
    const source = await readFile(eventPagePath, 'utf8')

    expect(source).not.toContain('getWebTelegramEventsChannelConfig')
    expect(source).not.toContain('telegramEventsChannelUrl')
    expect(source).toMatch(/<EventDetailView\s+client:load\s+event=\{event\}\s+body=\{body\}\s+builtAt=\{now\.getTime\(\)\}\s*\/>/s)
  })

  it('shows the inline confirmation for direct joins and signup returns without a Telegram dialog', async () => {
    const source = await readFile(eventDetailPath, 'utf8')

    expect(source).toContain('<EventRegistrationConfirmation')
    expect(source).toContain("notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'registered')")
    expect(source).toContain("notifyEventRegistrationOutcomeSafely(onJoinSuccess, 'already_registered')")
    expect(source).toContain("if (outcome === 'registered') setIsCalendarModalOpen(true)")
    expect(source).toContain('isEventRegistrationOutcome(welcomeEventJoin)')
    expect(source).toContain("if (welcomeEventJoin === 'registered') setIsCalendarModalOpen(true)")
    expect(source).not.toContain('Invitation au canal Telegram Events')
    expect(source).not.toContain('<TelegramEventsChannelCta')
    expect(source).not.toContain('showTelegramPrompt')
  })
})
