import { describe, expect, it } from 'bun:test'
import { join } from 'node:path'

import {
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

  it('finds projected events that disappeared from the selected mirror', () => {
    expect(findStaleProjectedEventIds(
      ['legacy-only', 'shared-event', 'removed-event'],
      ['shared-event', 'new-event'],
    )).toEqual(['legacy-only', 'removed-event'])
  })
})
