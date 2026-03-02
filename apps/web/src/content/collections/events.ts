import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { THEMES, FORMATS, MODES, STATUSES } from '../model'

export const eventsCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/events' }),
  schema: z.object({
    title: z.string(),
    // Legacy — conservés pendant la transition P1–P4
    date: z.string(),
    time: z.string().optional(),
    location: z.string(),
    image: z.string(),
    category: z.string().optional(),
    isPast: z.boolean().default(false),
    format: z.string().optional(),
    formatDetails: z.string().optional(),
    // Canonical — optionnels jusqu'à P5
    eventDate: z.string().optional(),
    themes: z.array(z.enum(THEMES)).optional(),
    excerpt: z.string().optional(),
    canonicalFormat: z.enum(FORMATS).optional(),
    mode: z.enum(MODES).optional(),
    status: z.enum(STATUSES).optional(),
    // UI display — restent dans Astro, non synchronisés en DB
    host: z
      .object({
        name: z.string(),
        avatar: z.string(),
        role: z.string(),
      })
      .optional(),
    group: z
      .object({
        name: z.string(),
        rating: z.number().optional(),
        reviews: z.number().optional(),
        logo: z.string().optional(),
      })
      .optional(),
    attendeesCount: z.number().optional(),
    attendees: z
      .array(
        z.object({
          id: z.number(),
          name: z.string(),
          avatar: z.string(),
          role: z.string(),
        })
      )
      .optional(),
    relatedEvents: z
      .array(
        z.object({
          id: z.string(),
          title: z.string(),
          date: z.string(),
          image: z.string(),
          format: z.string().optional(),
          location: z.string().optional(),
        })
      )
      .optional(),
  }),
})
