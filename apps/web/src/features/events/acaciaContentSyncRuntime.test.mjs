import { readFile } from 'node:fs/promises'
import { describe, expect, it } from 'bun:test'

const runtimePath = new URL('../../../../../infra/dev-vm/acacia/process-compose.acacia.yaml', import.meta.url)
const contentSyncPath = new URL('../../../scripts/sync-content-to-surreal.ts', import.meta.url)
const contentWatcherPath = new URL('../../../scripts/content-watcher.ts', import.meta.url)
const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)
const signUpPath = new URL('../auth/ui/SignUpView.tsx', import.meta.url)

describe('Acacia event registration readiness', () => {
  it('projects content before watching the Acacia runtime', async () => {
    const runtime = await readFile(runtimePath, 'utf8')

    expect(runtime).toContain('content-watcher:')
    expect(runtime).toContain('pnpm --filter @jeremie/web sync:content')
    expect(runtime).toContain('exec pnpm --filter @jeremie/web watch:content')
    expect(runtime).toContain('DATABASE_URL=ws://127.0.0.1:8000')
    expect(runtime).toContain('J12Z_CONTENT_MIRROR=dev')
    expect(runtime).toContain('ALLOW_NON_PUBLISHED_EVENT_REGISTRATION=true')
    expect(runtime).toContain('CONTENT_SYNC_MEET_ENABLED=false')
  })

  it('requires an explicit opt-in before content projection can mutate Calendar', async () => {
    const contentSync = await readFile(contentSyncPath, 'utf8')

    expect(contentSync).toContain('CONTENT_SYNC_MEET_ENABLED && CALENDAR_ENABLED')
    expect(contentSync).toContain("resolveEventProjectionSource(ROOT, process.env.J12Z_CONTENT_MIRROR)")
    expect(contentSync).toContain("repo.findBySourceAndKind('astro', 'event')")
    expect(contentSync).toContain('assertGeneratedEventProjectionSnapshot')
    expect(contentSync).toContain('pruneStaleEventProjections')
    expect(contentSync).toContain('reconcileMeeting: canAutoMeet')
  })

  it('fails the watcher process when a runtime sync fails', async () => {
    const watcher = await readFile(contentWatcherPath, 'utf8')

    expect(watcher).toContain('exiting so the runtime supervisor can restart the watcher')
    expect(watcher).toContain('await watcher?.close()')
    expect(watcher).toContain('process.exit(1)')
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
