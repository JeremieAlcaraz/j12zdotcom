import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'bun:test'

const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)
const coreEventsPath = new URL('../../../../core/src/routes/events.ts', import.meta.url)

describe('event registration readiness wiring', () => {
  it('returns registration readiness with the public registrations payload', async () => {
    const source = await readFile(coreEventsPath, 'utf8')

    expect(source).toContain('resolveEventRegistrationReadiness')
    expect(source).toContain('registrations: registrationsWithUsers, count, registrationStatus')
  })

  it('gates desktop and mobile actions while projection is preparing', async () => {
    const source = await readFile(eventDetailPath, 'utf8')

    expect(source).toContain("registrationStatus === 'preparing'")
    expect(source).toContain('Préparation de l’inscription…')
    expect(source).toContain('Préparation…')
    expect(source).toContain("data.registrationStatus !== 'preparing'")
    expect(source).toContain('}, 3000)')
  })
})
