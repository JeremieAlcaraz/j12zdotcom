import type { APIContext } from 'astro'
import { defineMiddleware } from 'astro:middleware'

const DEV_HOSTS = new Set([
  'dev.jeremiealcaraz.com',
  'api-dev.jeremiealcaraz.com',
  'oauth-dev.jeremiealcaraz.com',
])

const ROBOTS_HEADER = 'noindex, nofollow, noarchive, nosnippet'

function isDevPath(pathname: string): boolean {
  return pathname === '/dev' || pathname.startsWith('/dev/')
}

function normalizeHostname(value: string | null): string | null {
  if (!value) return null

  const firstValue = value.split(',')[0]?.trim()
  if (!firstValue) return null

  return firstValue.replace(/^https?:\/\//, '').split(':')[0]?.toLowerCase() ?? null
}

function isDevHost(context: APIContext): boolean {
  const candidates: Array<string | null> = [context.url.hostname]

  if (!context.isPrerendered) {
    candidates.push(
      context.request.headers.get('x-forwarded-host'),
      context.request.headers.get('host')
    )
  }

  return candidates.some(candidate => {
    const hostname = normalizeHostname(candidate)
    return hostname !== null && DEV_HOSTS.has(hostname)
  })
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url
  const shouldProtectDevPath = isDevPath(pathname)
  const shouldProtectDevHost = isDevHost(context)

  if (shouldProtectDevPath && !import.meta.env.DEV) {
    return new Response('Not Found', {
      status: 404,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Robots-Tag': ROBOTS_HEADER,
      },
    })
  }

  const response = await next()

  if (shouldProtectDevHost || shouldProtectDevPath) {
    response.headers.set('X-Robots-Tag', ROBOTS_HEADER)
  }

  return response
})
