/**
 * Endpoint build-time — index de recherche Orama
 *
 * Exporte tous les contenus publiés (articles + offers + events) sous forme
 * d'un tableau JSON plat, prêt à être chargé par l'island Search client-side.
 *
 * Approche B : index custom depuis les collections Astro — pas de crawler HTML,
 * contrôle total sur les champs indexés (title, excerpt, kind, themes, url).
 */

import { getCollection } from 'astro:content'
import { normalizeArticle, normalizeOffer, normalizeEvent } from '@/content/normalize'
import { isPublicContent } from '@/content/visibility'

export const prerender = true

export type SearchDocument = {
  id: string
  title: string
  excerpt: string
  kind: string
  themes: string[]
  url: string
  lifecycleStatus: string
  eventDate: string
}

export async function GET() {
  const [articles, offers, events] = await Promise.all([
    getCollection('articles', ({ data }) =>
      isPublicContent({ editorialStatus: data.editorialStatus })
    ),
    getCollection('offers', ({ data }) =>
      isPublicContent({
        editorialStatus: data.editorialStatus,
        lifecycleStatus: data.lifecycleStatus,
      })
    ),
    getCollection('events', ({ data }) =>
      isPublicContent({
        editorialStatus: data.editorialStatus,
        lifecycleStatus: data.lifecycleStatus,
      })
    ),
  ])

  const articleRecords = articles.map(normalizeArticle)
  const offerRecords = offers.map(normalizeOffer)
  const eventRecords = events.map(entry => ({
    ...normalizeEvent(entry),
    eventDate: entry.data.eventDate,
  }))

  const records: SearchDocument[] = [
    ...articleRecords.map(r => ({
      id: r.id,
      title: r.title,
      excerpt: r.excerpt ?? '',
      kind: r.kind,
      themes: r.themes,
      url: r.url,
      lifecycleStatus: r.lifecycleStatus ?? '',
      eventDate: '',
    })),
    ...offerRecords.map(r => ({
      id: r.id,
      title: r.title,
      excerpt: r.excerpt ?? '',
      kind: r.kind,
      themes: r.themes,
      url: r.url,
      lifecycleStatus: r.lifecycleStatus ?? '',
      eventDate: '',
    })),
    ...eventRecords.map(r => ({
      id: r.id,
      title: r.title,
      excerpt: r.excerpt ?? '',
      kind: r.kind,
      themes: r.themes,
      url: r.url,
      lifecycleStatus: r.lifecycleStatus ?? '',
      eventDate: r.eventDate,
    })),
  ].sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json' },
  })
}
