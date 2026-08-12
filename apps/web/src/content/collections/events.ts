import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { j12zContentCollectionBase } from '../j12z-content-mirror'
import { THEMES, FORMATS, MODES, MASCOT_POSTURES, EDITORIAL_STATUSES, EVENT_LIFECYCLE_STATUSES } from '../model'

export const eventsCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: j12zContentCollectionBase('events') }),
  schema: z
    .object({
    // The editorial title is independent from the cover artwork text, which has
    // its own truncation strategy in the cover generator.
    title: z.string().max(120),
    time: z.string().optional(),
    location: z.string(),
    image: z.string(),
    socialImage: z.string().optional(),
    // Canonical — obligatoires depuis T16
    themes: z.array(z.enum(THEMES)).min(1, 'Au moins un thème canonique requis.'),
    canonicalFormat: z.enum(FORMATS),
    mode: z.enum(MODES),
    // Canonical split status model
    editorialStatus: z.enum(EDITORIAL_STATUSES),
    lifecycleStatus: z.enum(EVENT_LIFECYCLE_STATUSES),
    // Cover metadata — pipeline générateur SVG
    mascotPosture: z.enum(MASCOT_POSTURES),
    coverStyle: z.literal('event-hero-v1').optional(),
    coverGenerated: z.boolean().optional(),
    replayUrl: z.string().url().optional(),
    eventDate: z.string(),
    eventEndDate: z.string().optional(),
    meeting: z.object({
      provider: z.literal('google-meet').default('google-meet'),
      accessType: z.enum(['open', 'trusted', 'restricted']).optional(),
      autoRecord: z.boolean().optional(),
    }).optional(),
    meetingAssistant: z.object({
      enabled: z.boolean(),
      provider: z.string().min(1).optional(),
    }).optional(),
    excerpt: z.string().optional(),
    // UI display — restent dans Astro, non synchronisés en DB
    host: z.object({
      name: z.literal('Jérémie Alcaraz'),
      avatar: z.literal('/images/jeremie-avatar.webp'),
      role: z.literal('Organisateur'),
    }),
    group: z
      .object({
        name: z.string(),
        rating: z.number().optional(),
        reviews: z.number().optional(),
        logo: z.string().optional(),
      })
      .optional(),
    capacity: z.number().optional(),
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
  })
    .superRefine((data, ctx) => {
      if (data.mode === 'en-ligne' && data.location !== 'En ligne') {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['location'],
          message: "Pour `mode: en-ligne`, `location` doit être exactement `En ligne`.",
        })
      }
    }),
})
