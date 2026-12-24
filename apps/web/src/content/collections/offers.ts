import { glob } from 'astro/loaders'
import { defineCollection, z } from 'astro:content'
import { j12zContentCollectionBase } from '../j12z-content-mirror'
import { THEMES, OFFER_TYPES, PRICE_TYPES, EDITORIAL_STATUSES, OFFER_LIFECYCLE_STATUSES } from '../model'

export const offerCollection = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: j12zContentCollectionBase('offers') }),
  schema: z.object({
    title: z
      .string()
      .max(50, 'Offer title must be ≤ 50 characters.')
      .refine(
        t => t.trim().split(/\s+/).length <= 3,
        'Offer title must be ≤ 3 words.'
      ),
    subtitle: z.string().optional(),
    meta_title: z.string().optional(),
    meta_description: z.string().optional(),
    seoImage: z.string().optional(),
    description: z.string(),
    // Legacy — encore requis pour les pages shop jusqu'à T18
    type: z.enum(['product', 'service']),
    // Prix et média — inchangés
    price: z.number().nonnegative().default(0),
    priceType: z.enum(PRICE_TYPES).optional(),
    currency: z.string().default('€'),
    isNew: z.boolean().default(false),
    featured: z.boolean().default(false),
    cover: z.string(),
    gallery: z.array(z.string()).default([]),
    ctaLabel: z.string().optional(),
    ctaUrl: z.string().optional(),
    // Legacy optional: conservé pour ancien contenu, non utilisé par le checkout DB-canonique
    stripePriceId: z.string().optional(),
    // Canonical — obligatoires depuis T16
    themes: z.array(z.enum(THEMES)).min(1, 'Au moins un thème canonique requis.'),
    offerType: z.enum(OFFER_TYPES),
    // Canonical split status model. Do not reintroduce legacy `status` in shop frontmatter:
    // visibility is driven by `editorialStatus` + `lifecycleStatus` via isPublicContent().
    editorialStatus: z.enum(EDITORIAL_STATUSES),
    lifecycleStatus: z.enum(OFFER_LIFECYCLE_STATUSES).optional(),
    excerpt: z.string().optional(),
  }),
})
