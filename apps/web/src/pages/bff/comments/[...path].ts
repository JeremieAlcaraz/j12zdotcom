import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

export const prerender = false

function resolveCoreCommentsPath(path: string | undefined) {
  const segments = (path ?? '')
    .split('/')
    .map(segment => segment.trim())
    .filter(Boolean)

  if (segments.some(segment => segment === '.' || segment === '..')) {
    return null
  }

  return segments.length > 0
    ? `/api/comments/${segments.map(segment => encodeURIComponent(segment)).join('/')}`
    : '/api/comments'
}

const proxyCommentsSubroute: APIRoute = async context => {
  const corePath = resolveCoreCommentsPath(context.params.path)
  if (!corePath) {
    return new Response(JSON.stringify({ success: false, error: 'Invalid comments path' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    })
  }

  return proxyToCore(context, corePath)
}

export const GET = proxyCommentsSubroute
export const POST = proxyCommentsSubroute
export const PUT = proxyCommentsSubroute
export const PATCH = proxyCommentsSubroute
export const DELETE = proxyCommentsSubroute
