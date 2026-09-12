import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { j12zContentCollectionBase } from '../j12z-content-mirror'
import {
  THEMES,
  FORMATS,
  MODES,
  MASCOT_POSTURES,
  EDITORIAL_STATUSES,
  EVENT_LIFECYCLE_STATUSES,
  EVENT_LEVELS,
} from '../model'

const prerequisiteId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)

const eventPrerequisiteToolSchema = z
  .object({
    id: prerequisiteId,
    label: z.string().min(1),
    required: z.boolean(),
    access: z.enum(['free', 'paid']),
    acceptedPlans: z.array(prerequisiteId),
  })
  .superRefine((tool, ctx) => {
    if (tool.access === 'paid' && tool.acceptedPlans.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['acceptedPlans'],
        message: 'Un outil payant doit déclarer au moins un abonnement accepté.',
      })
    }
    if (tool.access === 'free' && tool.acceptedPlans.length > 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['acceptedPlans'],
        message: 'Un outil gratuit ne doit pas déclarer d’abonnement payant.',
      })
    }
  })

const eventPrerequisitesSchema = z
  .object({
    paidToolsRequired: z.boolean(),
    preparationRequired: z.boolean(),
    tools: z.array(eventPrerequisiteToolSchema),
    preparation: z.array(z.string().min(1)),
  })
  .superRefine((prerequisites, ctx) => {
    const hasRequiredPaidTool = prerequisites.tools.some(tool => tool.required && tool.access === 'paid')
    if (prerequisites.paidToolsRequired !== hasRequiredPaidTool) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['paidToolsRequired'],
        message: 'paidToolsRequired doit correspondre aux outils payants obligatoires.',
      })
    }
    if (prerequisites.preparationRequired !== (prerequisites.preparation.length > 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['preparationRequired'],
        message: 'preparationRequired doit correspondre aux étapes de préparation.',
      })
    }
  })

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
    level: z.enum(EVENT_LEVELS).optional(),
    prerequisites: eventPrerequisitesSchema.optional(),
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
