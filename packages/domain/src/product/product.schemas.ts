import { z } from 'zod'

export const ProductCreateSchema = z.object({
  slug: z.string().min(1, 'Slug is required'),
  name: z.string().min(1, 'Name is required').max(200, 'Name too long'),
  type: z.enum(['product', 'service']),
  productType: z.string().optional(),
  serviceType: z.string().optional(),
  categories: z.array(z.string()).optional(),
  priceCents: z.number().int().min(0, 'Price cannot be negative'),
  priceType: z.enum(['from']).optional(),
  currency: z.string().optional(),
  description: z.string().optional(),
  summary: z.string().optional(),
  cover: z.string().url().optional(),
  gallery: z.array(z.string().url()).optional(),
  ctaLabel: z.string().optional(),
  ctaUrl: z.string().url().optional(),
  isNew: z.boolean().optional(),
  draft: z.boolean().optional(),
  notionId: z.string().optional(),
})

export const ProductUpdateSchema = ProductCreateSchema.omit({ slug: true }).partial()
