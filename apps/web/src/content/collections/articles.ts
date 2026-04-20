import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { THEMES, FORMATS, LEVELS, STATUSES, EDITORIAL_STATUSES } from '../model'

export const articleCollection = defineCollection({
  loader: glob({ pattern: ['**/*.{md,mdx}'], base: 'src/content/blog' }),
  schema: z.object({
    draft: z.boolean().default(false),
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.date(),
    image: z.string().optional(),
    author: z.string().default('Admin'),
    // Canonical — obligatoires depuis T16
    themes: z.array(z.enum(THEMES)).min(1, 'Au moins un thème canonique requis.'),
    // Legacy combined status (deprecated, optional during migration)
    status: z.enum(STATUSES).optional(),
    // Canonical editorial status
    editorialStatus: z.enum(EDITORIAL_STATUSES).optional(),
    publishedAt: z.date().optional(),
    excerpt: z.string().optional(),
    format: z.enum(FORMATS).optional(),
    level: z.enum(LEVELS).optional(),
    // Temps de lecture estimé (ex: '8 min') — blog
    readingTime: z.string().optional(),
  }),
})
