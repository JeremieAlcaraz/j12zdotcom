import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'bun:test'

const runtimePath = new URL('../../../../../infra/dev-vm/acacia/process-compose.acacia.yaml', import.meta.url)
const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)
const signUpPath = new URL('../auth/ui/SignUpView.tsx', import.meta.url)

describe('Acacia event registration readiness', () => {
  it('projects content before watching the Acacia runtime', async () => {
    const runtime = await readFile(runtimePath, 'utf8')

    expect(runtime).toContain('content-watcher:')
    expect(runtime).toContain('pnpm --filter @jeremie/web sync:content')
    expect(runtime).toContain('exec pnpm --filter @jeremie/web watch:content')
    expect(runtime).toContain('DATABASE_URL=ws://127.0.0.1:8000')
  })

  it('explains an unavailable event instead of showing a generic join error', async () => {
    const [eventDetail, signUp] = await Promise.all([
      readFile(eventDetailPath, 'utf8'),
      readFile(signUpPath, 'utf8'),
    ])

    expect(eventDetail).toContain("else if (res.status === 404)")
    expect(eventDetail).toContain("welcomeEventJoin === 'event_unavailable'")
    expect(signUp).toContain("appendEventJoinState(welcomeEventContext.returnTo, 'event_unavailable')")
  })
})
