/**
 * ArticleService - Business logic for Articles
 */

import type { ArticleRepository } from "./article.repo"
import type { Article, CreateArticleInput, UpdateArticleInput } from "./article.types"

export type ArticleServiceDeps = {
  articles: ArticleRepository
}

/**
 * Génère un slug depuis un titre
 * Ex: "Hello World!" -> "hello-world"
 */
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special chars
    .replace(/\s+/g, '-')     // Replace spaces with -
    .replace(/-+/g, '-')      // Replace multiple - with single -
}

export function makeArticleService(deps: ArticleServiceDeps) {
  return {
    async list(): Promise<Article[]> {
      return deps.articles.list()
    },

    async getById(id: string): Promise<Article | null> {
      if (!id?.trim()) {
        throw new Error("Article ID is required")
      }
      return deps.articles.getById(id)
    },

    async getBySlug(slug: string): Promise<Article | null> {
      if (!slug?.trim()) {
        throw new Error("Slug is required")
      }
      return deps.articles.getBySlug(slug.trim().toLowerCase())
    },

    async create(input: CreateArticleInput): Promise<Article> {
      // Validation : title requis
      if (!input.title?.trim()) {
        throw new Error("Article title is required and cannot be empty")
      }

      // Auto-générer slug si non fourni
      const slug = input.slug?.trim() || generateSlug(input.title)

      // Validation : slug unique
      const existing = await deps.articles.getBySlug(slug)
      if (existing) {
        throw new Error(`Slug "${slug}" is already taken`)
      }

      // Normalisation
      const normalized: CreateArticleInput = {
        title: input.title.trim(),
        slug,
        content: input.content?.trim() || undefined,
        status: input.status || "draft",
        authorId: input.authorId?.trim() || undefined,
      }

      return deps.articles.create(normalized)
    },

    async update(id: string, patch: UpdateArticleInput): Promise<Article> {
      if (!id?.trim()) {
        throw new Error("Article ID is required")
      }

      // Validation : title non vide si fourni
      if (patch.title !== undefined && !patch.title?.trim()) {
        throw new Error("Article title cannot be empty")
      }

      // Validation : slug unique si fourni
      if (patch.slug !== undefined) {
        const normalizedSlug = patch.slug.trim().toLowerCase()
        const existing = await deps.articles.getBySlug(normalizedSlug)
        if (existing && existing.id !== id) {
          throw new Error(`Slug "${normalizedSlug}" is already taken`)
        }
      }

      // Normalisation
      const normalized: UpdateArticleInput = {}
      if (patch.title !== undefined) normalized.title = patch.title.trim()
      if (patch.slug !== undefined) normalized.slug = patch.slug.trim().toLowerCase()
      if (patch.content !== undefined) normalized.content = patch.content?.trim() || undefined
      if (patch.status !== undefined) normalized.status = patch.status
      if (patch.authorId !== undefined) normalized.authorId = patch.authorId?.trim() || undefined

      return deps.articles.update(id, normalized)
    },

    async remove(id: string): Promise<void> {
      if (!id?.trim()) {
        throw new Error("Article ID is required")
      }

      const existing = await deps.articles.getById(id)
      if (!existing) {
        throw new Error(`Article with id "${id}" not found`)
      }

      return deps.articles.remove(id)
    },
  }
}

export type ArticleService = ReturnType<typeof makeArticleService>
