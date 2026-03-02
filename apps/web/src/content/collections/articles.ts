import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { THEMES, FORMATS, LEVELS, STATUSES } from '../model'

export const articleCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/blog' }),
  schema: z.object({
    title: z.string(),
    meta_title: z.string().optional(),
    description: z.string().optional(),
    date: z.date(),
    image: z.string().optional(),
    author: z.string().default('Admin'),
    // Legacy — conservés pendant la transition P1–P4
    categories: z.array(z.string()).default(['others']),
    tags: z.array(z.string()).default(['others']),
    draft: z.boolean().optional(),
    // Canonical — optionnels jusqu'à P5
    publishedAt: z.date().optional(),
    themes: z.array(z.enum(THEMES)).optional(),
    excerpt: z.string().optional(),
    format: z.enum(FORMATS).optional(),
    level: z.enum(LEVELS).optional(),
    status: z.enum(STATUSES).optional(),
  }),
})
