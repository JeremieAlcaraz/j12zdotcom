/**
 * Accès au contenu depuis les pages Astro — lecture Astro pure
 *
 * T17 : SurrealDB retiré du chemin de rendu.
 * Ces fonctions lisent directement les collections Astro.
 * SurrealDB reste utilisé uniquement pour les API runtime (checkout, orders, sync).
 */

import { getCollection } from 'astro:content'
import type { ContentRecord } from '@/content/normalize'
import { normalizeArticle, normalizeOffer, normalizeEvent } from '@/content/normalize'
import { isPublicContent } from '@/content/visibility'

/**
 * Tous les contenus publiés d'un thème donné (articles + offers + events).
 */
export async function getContentByTheme(theme: string): Promise<ContentRecord[]> {
  const [articles, offers, events] = await Promise.all([
    getCollection('articles'),
    getCollection('offers'),
    getCollection('events'),
  ])

  return [
    ...articles.map(normalizeArticle),
    ...offers.map(normalizeOffer),
    ...events.map(normalizeEvent),
  ]
    .filter(
      r =>
        r.themes.includes(theme as any) &&
        isPublicContent({ editorialStatus: r.editorialStatus, lifecycleStatus: r.lifecycleStatus }),
    )
    .sort((a, b) => a.kind.localeCompare(b.kind) || a.id.localeCompare(b.id))
}

/**
 * Contenus liés à un article, filtrés par thèmes communs.
 * Exclut le slug courant, limite à `limit` résultats.
 */
export async function getRelatedContents(
  slug: string,
  themes: string[] = [],
  limit = 3,
): Promise<ContentRecord[]> {
  if (themes.length === 0) return []

  const [articles, offers, events] = await Promise.all([
    getCollection('articles'),
    getCollection('offers'),
    getCollection('events'),
  ])

  return [
    ...articles.map(normalizeArticle),
    ...offers.map(normalizeOffer),
    ...events.map(normalizeEvent),
  ]
    .filter(
      r =>
        r.id !== slug &&
        isPublicContent({ editorialStatus: r.editorialStatus, lifecycleStatus: r.lifecycleStatus }) &&
        r.themes.some(t => themes.includes(t as string)),
    )
    .slice(0, limit)
}
