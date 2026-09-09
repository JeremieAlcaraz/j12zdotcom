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

export function findStaleProjectedEventIds(
  projectedIds: Iterable<string>,
  selectedIds: Iterable<string>,
): string[] {
  const selected = new Set(selectedIds)
  return [...projectedIds].filter(id => !selected.has(id)).sort()
}
