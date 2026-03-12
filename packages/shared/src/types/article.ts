import { z } from "zod"

/**
 * Article schema for CRUD operations
 */
export const ArticleCreateSchema = z.object({
  title: z.string().min(1, "Title is required").max(300, "Title too long"),
  slug: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(["draft", "published"]).optional(),
  authorId: z.string().optional(),
})

export const ArticleUpdateSchema = ArticleCreateSchema.partial()

export const ArticleSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  content: z.string().optional(),
  status: z.enum(["draft", "published"]),
  authorId: z.string().optional(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
})

export type ArticleCreate = z.infer<typeof ArticleCreateSchema>
export type ArticleUpdate = z.infer<typeof ArticleUpdateSchema>
export type Article = z.infer<typeof ArticleSchema>
