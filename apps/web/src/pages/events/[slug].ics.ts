import { getCollection } from 'astro:content'
import { buildIcsContent } from '@features/events/lib/calendar'
import { isPublicContent } from '@/content/visibility'

export const prerender = false

export async function GET({ params, request }: { params: { slug?: string }; request: Request }) {
  const slug = params.slug?.trim()
  if (!slug) return new Response('Missing event slug', { status: 400 })

  const events = await getCollection('events', ({ id, data }) =>
    id === slug
    && isPublicContent({
      editorialStatus: data.editorialStatus,
      lifecycleStatus: data.lifecycleStatus,
    })
  )

  const event = events[0]
  if (!event) return new Response('Event not found', { status: 404 })

  const baseUrl = new URL(request.url)
  const pageUrl = new URL(`/events/${event.id}`, baseUrl.origin).href
  const ics = buildIcsContent({
    id: event.id,
    title: event.data.title,
    eventDate: event.data.eventDate,
    eventEndDate: event.data.eventEndDate,
    location: event.data.location,
    excerpt: event.data.excerpt,
  }, pageUrl)

  if (!ics) return new Response('Event has no valid date', { status: 404 })

  return new Response(ics, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${event.id}.ics"`,
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}
