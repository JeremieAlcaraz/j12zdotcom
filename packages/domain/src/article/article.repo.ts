/**
 * ArticleRepository interface
 */

import type { Article, CreateArticleInput, UpdateArticleInput } from "./article.types"

export interface ArticleRepository {
  list(): Promise<Article[]>
  getById(id: string): Promise<Article | null>
  getBySlug(slug: string): Promise<Article | null>
  create(input: CreateArticleInput): Promise<Article>
  update(id: string, patch: UpdateArticleInput): Promise<Article>
  remove(id: string): Promise<void>
}
