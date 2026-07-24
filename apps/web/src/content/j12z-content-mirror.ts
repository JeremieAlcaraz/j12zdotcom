import { isAbsolute, join, resolve } from 'node:path'

const SUPPORTED_J12Z_CONTENT_MIRRORS = ['prod', 'dev'] as const

export type J12zContentMirror = (typeof SUPPORTED_J12Z_CONTENT_MIRRORS)[number]

function resolveJ12zContentMirror(): J12zContentMirror {
  const raw = process.env.J12Z_CONTENT_MIRROR ?? 'prod'

  if (!SUPPORTED_J12Z_CONTENT_MIRRORS.includes(raw as J12zContentMirror)) {
    throw new Error(
      `Unsupported J12Z_CONTENT_MIRROR=${JSON.stringify(raw)}. Expected one of: ${SUPPORTED_J12Z_CONTENT_MIRRORS.join(', ')}.`
    )
  }

  const allowLocalDevMirror = process.env.J12Z_CONTENT_LOCAL_DEV_MIRROR === '1'
  if (raw === 'dev' && process.env.CI === 'true') {
    throw new Error('Refusing J12Z_CONTENT_MIRROR=dev in CI. The dev mirror is local-only.')
  }
  if (raw === 'dev' && !allowLocalDevMirror) {
    throw new Error('Refusing J12Z_CONTENT_MIRROR=dev without J12Z_CONTENT_LOCAL_DEV_MIRROR=1. Use the dedicated local preview scripts.')
  }

  return raw as J12zContentMirror
}

export const j12zContentMirror = resolveJ12zContentMirror()

export function j12zContentCollectionBase(collection: 'articles' | 'events' | 'offers' | 'pages'): string {
  const releasePayload = process.env.J12Z_CONTENT_RELEASE_PAYLOAD
  if (releasePayload) {
    if (process.env.J12Z_CONTENT_STATIC_RENDER !== '1') {
      throw new Error('Refusing J12Z_CONTENT_RELEASE_PAYLOAD outside the explicit static release renderer.')
    }
    if (j12zContentMirror !== 'prod') {
      throw new Error('Static content releases may only replace the production mirror.')
    }
    if (!isAbsolute(releasePayload)) {
      throw new Error('J12Z_CONTENT_RELEASE_PAYLOAD must be an absolute path.')
    }
    return join(resolve(releasePayload), collection)
  }

  return `src/content/generated/j12z-content/${j12zContentMirror}/${collection}`
}
