import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { j12zContentCollectionBase } from '../j12z-content-mirror'

const pageBlock = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('richText'),
    id: z.string().min(1),
    title: z.string().max(80).optional(),
  }),
  z.object({
    type: z.literal('features'),
    id: z.string().min(1),
    title: z.string().max(80).optional(),
    items: z
      .array(
        z.object({
          title: z.string().min(1).max(60),
          text: z.string().min(1).max(200),
        })
      )
      .min(1)
      .max(12),
  }),
  z.object({
    type: z.literal('cta'),
    id: z.string().min(1),
    text: z.string().min(1).max(240),
    href: z.string().min(1),
    label: z.string().min(1).max(40),
  }),
])

export type PageBlock = z.infer<typeof pageBlock>

export const pagesCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: j12zContentCollectionBase('pages') }),
  schema: z.object({
    title: z.string().min(1).max(80),
    excerpt: z.string().max(240).optional(),
    status: z.enum(['draft', 'published']).default('draft'),
    seo: z
      .object({
        title: z.string().max(70).optional(),
        description: z.string().max(160).optional(),
        noindex: z.boolean().default(false),
      })
      .optional(),
    updatedAt: z.coerce.date().optional(),
    blocks: z.array(pageBlock).default([]),
  }),
})
