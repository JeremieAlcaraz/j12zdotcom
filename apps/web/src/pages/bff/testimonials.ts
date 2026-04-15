// BFF endpoint for testimonials
import type { APIRoute } from 'astro'
import { createRepositories } from '@jeremie/db'
import { proxyToCore } from '@shared/http/bffProxy'
import type { TestimonialOfferType } from '@jeremie/domain'

export const prerender = false

export const GET: APIRoute = async context => {
  const url = new URL(context.request.url)
  const limit = parseInt(url.searchParams.get('limit') ?? '24', 10)
  const offerSlugs = url.searchParams.getAll('offerSlugs')
  const offerTypes = url.searchParams.getAll('offerTypes') as TestimonialOfferType[]

  try {
    const { testimonials } = await createRepositories()

    const results = await testimonials.findApproved({
      limit,
      offerSlugs: offerSlugs.length > 0 ? offerSlugs : undefined,
      offerTypes: offerTypes.length > 0 ? offerTypes : undefined,
    })

    return new Response(
      JSON.stringify({
        success: true,
        data: results,
        count: results.length,
      }),
      {
        status: 200,
        headers: { 'content-type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('[bff/testimonials] Error:', error)
    return new Response(
      JSON.stringify({
        success: false,
        error: 'Failed to fetch testimonials',
      }),
      {
        status: 500,
        headers: { 'content-type': 'application/json' },
      }
    )
  }
}

export const POST: APIRoute = async context => proxyToCore(context, '/api/testimonials')