/**
 * Accès à SurrealDB `content` depuis les pages Astro
 *
 * Wrapper léger autour du repo — gère la connexion et le fallback silencieux.
 * Si la DB est indisponible, les fonctions retournent [] sans faire crasher la page.
 */

import { createClient, makeSurrealContentRepository } from '@jeremie/db'
import type { ContentRecord } from '@jeremie/db'
import { getCollection } from 'astro:content'
import { normalizeArticle, normalizeOffer, normalizeEvent } from '@/content/normalize'

/**
 * Récupère les contenus liés à un article :
 * - Edges curated=true en priorité (triés par weight)
 * - Fallback par thèmes si aucun edge trouvé
 * - [] si DB indisponible
 */
/**
 * Tous les contenus d'un thème donné (articles + offers + events mélangés).
 * Fallback sur les collections Astro si SurrealDB est indisponible.
 */
export async function getContentByTheme(theme: string): Promise<ContentRecord[]> {
  try {
    const db = await createClient()
    const repo = makeSurrealContentRepository(db)
    return await repo.findByTheme(theme)
  } catch {
    // Fallback build-time : lire directement depuis les collections Astro
    const [articles, offers, events] = await Promise.all([
      getCollection('articles'),
      getCollection('offers'),
      getCollection('events'),
    ])
    const now = new Date()
    return [
      ...articles.map(normalizeArticle),
      ...offers.map(normalizeOffer),
      ...events.map(normalizeEvent),
    ]
      .filter(
        r =>
          r.themes.includes(theme as any) &&
          (r.status === 'published' || r.status === 'upcoming'),
      )
      .map(r => ({ ...r, views: 0, syncedAt: now }))
  }
}

export async function getRelatedContents(
  slug: string,
  themes: string[] = [],
  limit = 3,
): Promise<ContentRecord[]> {
  try {
    const db = await createClient()
    const repo = makeSurrealContentRepository(db)
    return await repo.findRelated(slug, themes, limit)
  } catch {
    return []
  }
}
