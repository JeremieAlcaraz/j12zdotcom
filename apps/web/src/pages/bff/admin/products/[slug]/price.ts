import type { APIRoute } from 'astro'
import { proxyToCore } from '@shared/http/bffProxy'

export const prerender = false

export const POST: APIRoute = async context => {
  const slug = context.params.slug
  if (!slug) {
    return new Response(JSON.stringify({ success: false, error: 'Missing slug' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    })
  }

  return proxyToCore(context, `/api/products/${slug}/price`)
}
