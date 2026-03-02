import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { THEMES, OFFER_TYPES, STATUSES } from '../model'

const TITLE_MAX_LENGTH = 30

export const offerCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/shop' }),
  schema: z.object({
    title: z
      .string()
      .max(
        TITLE_MAX_LENGTH,
        `Shop title must be <= ${TITLE_MAX_LENGTH} characters (build-blocking rule).`
      ),
    description: z.string(),
    summary: z.string().optional(),
    // Legacy — conservés pendant la transition P1–P4
    type: z.enum(['product', 'service']),
    productType: z.enum(['templates-notion', 'musiques', 'prompts', 'divers']).optional(),
    serviceType: z.enum(['formation', 'coaching', 'ateliers']).optional(),
    categories: z
      .array(z.enum(['notion', 'automatisation', 'ai', 'sante', 'prendre-soin']))
      .default([]),
    draft: z.boolean().optional(),
    // Prix et média — inchangés
    price: z.number().nonnegative().default(0),
    priceType: z.enum(['from']).optional(),
    currency: z.string().default('€'),
    isNew: z.boolean().default(false),
    cover: z.string(),
    gallery: z.array(z.string()).default([]),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
    // Canonical — optionnels jusqu'à P5
    offerKind: z.enum(['product', 'service']).optional(),
    offerType: z.enum(OFFER_TYPES).optional(),
    themes: z.array(z.enum(THEMES)).optional(),
    excerpt: z.string().optional(),
    status: z.enum(STATUSES).optional(),
  }),
})
