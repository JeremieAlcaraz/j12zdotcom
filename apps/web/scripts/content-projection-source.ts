import { join } from 'node:path'

export const J12Z_CONTENT_MIRRORS = ['dev', 'prod'] as const

export type J12zContentMirror = (typeof J12Z_CONTENT_MIRRORS)[number]

export type EventProjectionSource = {
  dir: string
  mirror: J12zContentMirror | null
  usesGeneratedMirror: boolean
}

export function resolveEventProjectionSource(
  contentRoot: string,
  rawMirror: string | undefined,
): EventProjectionSource {
  const mirror = rawMirror?.trim()

  if (!mirror) {
    return {
      dir: join(contentRoot, 'events'),
      mirror: null,
      usesGeneratedMirror: false,
    }
  }

  if (!J12Z_CONTENT_MIRRORS.includes(mirror as J12zContentMirror)) {
    throw new Error(
      `Unsupported J12Z_CONTENT_MIRROR ${JSON.stringify(mirror)}; expected one of: ${J12Z_CONTENT_MIRRORS.join(', ')}`,
    )
  }

  return {
    dir: join(contentRoot, 'generated', 'j12z-content', mirror, 'events'),
    mirror: mirror as J12zContentMirror,
    usesGeneratedMirror: true,
  }
}

export function assertGeneratedEventProjectionSnapshot(
  source: EventProjectionSource,
  manifest: unknown,
  discoveredEventCount: number,
  allowEmpty = false,
): void {
  if (!source.usesGeneratedMirror) return

  if (!manifest || typeof manifest !== 'object') {
    throw new Error('Generated event mirror manifest must be an object')
  }

  const data = manifest as {
    generatedFrom?: unknown
    mirrorMode?: unknown
    collections?: { events?: unknown }
  }
  const expectedEventCount = data.collections?.events

  if (data.generatedFrom !== 'j12z-content') {
    throw new Error('Generated event mirror manifest has an unexpected source')
  }
  if (data.mirrorMode !== source.mirror) {
    throw new Error(
      `Generated event mirror manifest mode ${JSON.stringify(data.mirrorMode)} does not match ${JSON.stringify(source.mirror)}`,
    )
  }
  if (!Number.isInteger(expectedEventCount) || (expectedEventCount as number) < 0) {
    throw new Error('Generated event mirror manifest has an invalid events count')
  }
  if (expectedEventCount !== discoveredEventCount) {
    throw new Error(
      `Generated event mirror is incomplete: manifest expects ${expectedEventCount} events, found ${discoveredEventCount}`,
    )
  }
  if (discoveredEventCount === 0 && !allowEmpty) {
    throw new Error(
      'Generated event mirror is empty; set CONTENT_SYNC_ALLOW_EMPTY_EVENT_MIRROR=1 to confirm destructive pruning',
    )
  }
}

export function findStaleProjectedEventIds(
  projectedIds: Iterable<string>,
  selectedIds: Iterable<string>,
): string[] {
  const selected = new Set(selectedIds)
  return [...projectedIds].filter(id => !selected.has(id)).sort()
}
