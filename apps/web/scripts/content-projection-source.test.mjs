import { describe, expect, it } from 'bun:test'
import { join } from 'node:path'

import {
  assertGeneratedEventProjectionSnapshot,
  findStaleProjectedEventIds,
  resolveEventProjectionSource,
} from './content-projection-source'

describe('event content projection source', () => {
  const root = '/workspace/apps/web/src/content'

  it('uses the legacy event directory only when no mirror is configured', () => {
    expect(resolveEventProjectionSource(root, undefined)).toEqual({
      dir: join(root, 'events'),
      mirror: null,
      usesGeneratedMirror: false,
    })
  })

  it.each(['dev', 'prod'])('selects the generated %s event mirror', mirror => {
    expect(resolveEventProjectionSource(root, ` ${mirror} `)).toEqual({
      dir: join(root, 'generated', 'j12z-content', mirror, 'events'),
      mirror,
      usesGeneratedMirror: true,
    })
  })

  it('rejects an unsupported mirror instead of silently reading another source', () => {
    expect(() => resolveEventProjectionSource(root, 'preview')).toThrow(
      'Unsupported J12Z_CONTENT_MIRROR "preview"; expected one of: dev, prod',
    )
  })

  it('accepts a complete generated mirror matching its manifest', () => {
    const source = resolveEventProjectionSource(root, 'dev')

    expect(() => assertGeneratedEventProjectionSnapshot(source, {
      generatedFrom: 'j12z-content',
      mirrorMode: 'dev',
      collections: { events: 2 },
    }, 2)).not.toThrow()
  })

  it('rejects a partial mirror before it can prune projected events', () => {
    const source = resolveEventProjectionSource(root, 'dev')

    expect(() => assertGeneratedEventProjectionSnapshot(source, {
      generatedFrom: 'j12z-content',
      mirrorMode: 'dev',
      collections: { events: 39 },
    }, 4)).toThrow('Generated event mirror is incomplete: manifest expects 39 events, found 4')
  })

  it('rejects an empty mirror unless destructive pruning is explicitly confirmed', () => {
    const source = resolveEventProjectionSource(root, 'dev')
    const manifest = {
      generatedFrom: 'j12z-content',
      mirrorMode: 'dev',
      collections: { events: 0 },
    }

    expect(() => assertGeneratedEventProjectionSnapshot(source, manifest, 0)).toThrow(
      'CONTENT_SYNC_ALLOW_EMPTY_EVENT_MIRROR=1',
    )
    expect(() => assertGeneratedEventProjectionSnapshot(source, manifest, 0, true)).not.toThrow()
  })

  it('rejects a manifest from another mirror', () => {
    const source = resolveEventProjectionSource(root, 'prod')

    expect(() => assertGeneratedEventProjectionSnapshot(source, {
      generatedFrom: 'j12z-content',
      mirrorMode: 'dev',
      collections: { events: 33 },
    }, 33)).toThrow('does not match "prod"')
  })

  it('finds projected events that disappeared from the selected mirror', () => {
    expect(findStaleProjectedEventIds(
      ['legacy-only', 'shared-event', 'removed-event'],
      ['shared-event', 'new-event'],
    )).toEqual(['legacy-only', 'removed-event'])
  })
})
