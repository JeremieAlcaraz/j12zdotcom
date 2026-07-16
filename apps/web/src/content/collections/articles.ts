import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { j12zContentCollectionBase } from '../j12z-content-mirror'
import { THEMES, FORMATS, LEVELS, EDITORIAL_STATUSES } from '../model'

export const articleCollection = defineCollection({
  loader: glob({ pattern: ['**/*.{md,mdx}'], base: j12zContentCollectionBase('articles') }),
  schema: z.object({
    draft: z.boolean().default(false),
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.coerce.date(),
    image: z.string().optional(),
    heroImage: z.string().optional(),
    author: z.string().default('Admin'),
    // Canonical — obligatoires depuis T16
    themes: z.array(z.enum(THEMES)).min(1, 'Au moins un thème canonique requis.'),
    // Canonical editorial status
    editorialStatus: z.enum(EDITORIAL_STATUSES),
    publishedAt: z.coerce.date().optional(),
    excerpt: z.string().optional(),
    format: z.enum(FORMATS).optional(),
    level: z.enum(LEVELS).optional(),
    // Temps de lecture estimé (ex: '8 min') — blog
    readingTime: z.string().optional(),
    // Slugs éditoriaux optionnels pour prioriser les articles liés.
    relatedPosts: z.array(z.string()).optional(),
  }),
})
