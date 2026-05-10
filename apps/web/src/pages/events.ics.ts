import { getCollection } from 'astro:content'
import { buildIcsFeedContent } from '@features/events/lib/calendar'
import { isPastEvent, isPublicContent } from '@/content/visibility'

export const prerender = false

export async function GET({ request }: { request: Request }) {
  const baseUrl = new URL(request.url)
  const now = new Date()

  const events = await getCollection('events', ({ data }) =>
    isPublicContent({
      editorialStatus: data.editorialStatus,
      lifecycleStatus: data.lifecycleStatus,
    })
    && !isPastEvent({
      lifecycleStatus: data.lifecycleStatus,
      eventDate: data.eventDate,
      now,
    })
  )

  const feedEvents = events
    .map(event => ({
      id: event.id,
      title: event.data.title,
      eventDate: event.data.eventDate,
      eventEndDate: event.data.eventEndDate,
      location: event.data.location,
      excerpt: event.data.excerpt,
      pageUrl: new URL(`/events/${event.id}`, baseUrl.origin).href,
    }))
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())

  return new Response(buildIcsFeedContent(feedEvents), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'inline; filename="jeremiealcaraz-events.ics"',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  })
}
