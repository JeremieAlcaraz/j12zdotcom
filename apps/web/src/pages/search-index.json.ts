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
import { ARTICLE_DRAWINGS } from '@features/blog/model/article-drawings'
import { EVENT_DRAWINGS } from '@features/events/model/event-drawings'
import type { SearchDocument } from '@features/search/lib/searchDocuments'
import { OFFER_DRAWINGS } from '@features/shop/content/offerDrawings'
import type { PageTone } from '@shared/types/pageTone'

export const prerender = true

/** Le dessin de la page quand il existe, sinon la couverture. */
function pickImage(
  drawing: { src: string; tone: PageTone } | undefined,
  cover = ''
): Pick<SearchDocument, 'image' | 'tone'> {
  return drawing ? { image: drawing.src, tone: drawing.tone } : { image: cover, tone: '' }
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
      ...pickImage(ARTICLE_DRAWINGS[r.id], r.image),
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
      ...pickImage(OFFER_DRAWINGS[r.id], r.image),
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
      ...pickImage(EVENT_DRAWINGS[r.id], `/covers/events/${r.id}.4x3.svg`),
    })),
  ].sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))

  return new Response(JSON.stringify(records), {
    headers: { 'Content-Type': 'application/json' },
  })
}
