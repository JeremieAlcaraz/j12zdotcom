/**
 * Article domain types
 */

import type { Identified, Timestamped } from "@jeremie/shared/base"

/**
 * Article - Entité complète du domaine
 *
 * Utilise Identified + Timestamped (pas Named car on a "title" pas "name")
 */
export type Article = Identified & Timestamped & {
  title: string
  slug: string
  content?: string
  status: "draft" | "published"
  authorId?: string
}

/**
 * CreateArticleInput - Ce qu'on reçoit pour créer un Article
 *
 * slug peut être auto-généré depuis le title si non fourni
 */
export type CreateArticleInput = {
  title: string
  slug?: string
  content?: string
  status?: "draft" | "published"
  authorId?: string
}

/**
 * UpdateArticleInput - Ce qu'on reçoit pour modifier un Article
 */
export type UpdateArticleInput = {
  title?: string
  slug?: string
  content?: string
  status?: "draft" | "published"
  authorId?: string
}
