/**
 * Seed éditorial des relations `recommends`
 *
 * Déclare les liens forts entre contenus : article → offer, article → event, etc.
 * Ces relations sont créées dans SurrealDB par le script sync:content (T10).
 *
 * Convention weight :
 *   0.9–1.0 — mention directe dans le contenu
 *   0.7–0.9 — lien thématique fort, suite naturelle
 *   0.5–0.7 — suggestion complémentaire, lien plus distant
 *
 * Les edges curated=true sont prioritaires sur les suggestions automatiques (T11+).
 *
 * Voir : plans/collections-refactor/recommendations-seed.md
 */

export type RecommendationSeed = {
  from: string     // slug du contenu source
  to: string       // slug du contenu cible
  weight: number   // pertinence du lien (0.0 → 1.0)
  curated: boolean // toujours true ici — c'est un choix éditorial
  why?: string     // raison lisible (optionnel mais recommandé)
}

export const RECOMMENDATIONS: RecommendationSeed[] = [
  // ── Article : crm-notion ───────────────────────────────────────────────────
  {
    from: 'crm-notion',
    to: 'template-crm-notion',
    weight: 0.95,
    curated: true,
    why: "Template mentionné dans l'article — prêt à l'emploi",
  },
  {
    from: 'crm-notion',
    to: 'atelier-crm-notion-montpellier',
    weight: 0.85,
    curated: true,
    why: "Atelier pour mettre en pratique avec accompagnement",
  },

  // ── Article : productivite-douce ───────────────────────────────────────────
  {
    from: 'productivite-douce',
    to: 'template-second-cerveau',
    weight: 0.90,
    curated: true,
    why: "Template aligné avec la méthode D.O.U.C.E. de l'article",
  },
  {
    from: 'productivite-douce',
    to: 'formation-notion',
    weight: 0.75,
    curated: true,
    why: "Pour structurer son système Notion après lecture",
  },
]
