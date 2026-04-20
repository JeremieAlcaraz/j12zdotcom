import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { THEMES, OFFER_TYPES, STATUSES, EDITORIAL_STATUSES, OFFER_LIFECYCLE_STATUSES } from '../model'

export const offerCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: 'src/content/shop' }),
  schema: z.object({
    title: z
      .string()
      .max(50, 'Offer title must be ≤ 50 characters.')
      .refine(
        t => t.trim().split(/\s+/).length <= 3,
        'Offer title must be ≤ 3 words.'
      ),
    description: z.string(),
    // Legacy — encore requis pour les pages shop jusqu'à T18
    type: z.enum(['product', 'service']),
    // Prix et média — inchangés
    price: z.number().nonnegative().default(0),
    priceType: z.enum(['from']).optional(),
    currency: z.string().default('€'),
    isNew: z.boolean().default(false),
    featured: z.boolean().default(false),
    cover: z.string(),
    gallery: z.array(z.string()).default([]),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
    // Prix Stripe fixe — si présent, le checkout utilisera ce price_id plutôt que price_data dynamique
    stripePriceId: z.string().optional(),
    // Canonical — obligatoires depuis T16
    themes: z.array(z.enum(THEMES)).min(1, 'Au moins un thème canonique requis.'),
    offerType: z.enum(OFFER_TYPES),
    // Legacy combined status (deprecated, optional during migration)
    status: z.enum(STATUSES).optional(),
    // Canonical split status model
    editorialStatus: z.enum(EDITORIAL_STATUSES).optional(),
    lifecycleStatus: z.enum(OFFER_LIFECYCLE_STATUSES).optional(),
    excerpt: z.string().optional(),
  }),
})
