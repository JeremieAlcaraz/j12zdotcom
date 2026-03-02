/**
 * Accès à SurrealDB `content` depuis les pages Astro
 *
 * Wrapper léger autour du repo — gère la connexion et le fallback silencieux.
 * Si la DB est indisponible, les fonctions retournent [] sans faire crasher la page.
 */

import { createClient, makeSurrealContentRepository } from '@jeremie/db'
import type { ContentRecord } from '@jeremie/db'

/**
 * Récupère les contenus liés à un article :
 * - Edges curated=true en priorité (triés par weight)
 * - Fallback par thèmes si aucun edge trouvé
 * - [] si DB indisponible
 */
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
