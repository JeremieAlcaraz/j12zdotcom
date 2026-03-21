import { z } from 'zod'

export const ArticleCreateSchema = z.object({
  title: z.string().min(1, 'Title is required').max(300, 'Title too long'),
  slug: z.string().optional(),
  content: z.string().optional(),
  status: z.enum(['draft', 'published']).optional(),
  authorId: z.string().optional(),
})

export const ArticleUpdateSchema = ArticleCreateSchema.partial()
