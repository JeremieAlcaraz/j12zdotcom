import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'

export const nowCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/now' }),
  schema: z.object({
    lastUpdate: z.date(),
    status: z.enum(['current', 'archived']),
    focus: z.object({
      emoji: z.string(),
      title: z.string(),
      description: z.string(),
    }),
    location: z.object({
      emoji: z.string(),
      city: z.string(),
      description: z.string(),
    }),
    learning: z
      .array(z.object({ emoji: z.string(), title: z.string(), description: z.string() }))
      .optional(),
    listening: z
      .array(
        z.object({
          title: z.string(),
          artist: z.string().optional(),
          embedType: z.enum(['spotify', 'soundcloud', 'youtube', 'custom']),
          embedUrl: z.string(),
          description: z.string().optional(),
        })
      )
      .optional(),
    personal: z
      .array(z.object({ emoji: z.string(), title: z.string(), description: z.string() }))
      .optional(),
    limits: z
      .array(z.object({ emoji: z.string(), title: z.string(), description: z.string() }))
      .optional(),
  }),
})
