// Resolver for testimonials - reads from DB via BFF
import type { ShopProduct } from '@features/shop/model/types'
import type { ProductPageSection } from '@features/shop/content/productPageConfig'

export type ResolvedTestimonial = {
  id: string
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
}

const asResolved = (t: {
  id: string
  quote: string
  author: string
  role?: string | null
  rating: number
  photo?: string | null
}): ResolvedTestimonial => ({
  id: t.id,
  quote: t.quote,
  author: t.author,
  role: t.role ?? undefined,
  rating: t.rating,
  photo: t.photo ?? undefined,
})

// In-memory cache for SSR/prerender
const cache = new Map<string, { data: ResolvedTestimonial[]; timestamp: number }>()
const CACHE_TTL = 60 * 1000 // 1 minute

async function fetchTestimonials(options?: {
  limit?: number
  offerSlugs?: string[]
  offerTypes?: string[]
}): Promise<ResolvedTestimonial[]> {
  const params = new URLSearchParams()
  if (options?.limit) params.set('limit', String(options.limit))
  options?.offerSlugs?.forEach(slug => params.append('offerSlugs', slug))
  options?.offerTypes?.forEach(type => params.append('offerTypes', type))

  const url = `/bff/testimonials${params.toString() ? `?${params}` : ''}`

  try {
    const res = await fetch(url, { credentials: 'include' })
    if (!res.ok) return []
    const body = await res.json()
    return (body.data ?? []).map((t: ResolvedTestimonial) => asResolved(t as any))
  } catch {
    return []
  }
}

export async function resolveTestimonialsForSection(
  section: ProductPageSection,
  product: ShopProduct
): Promise<ResolvedTestimonial[]> {
  if (section.type !== 'testimonials') return []

  const source = section.content.source
  const limit = source.mode === 'autoByProduct' ? (source.limit ?? 6) : 24

  if (source.mode === 'manual') {
    // Manual items - no DB needed
    return (section.content.items ?? [])
      .map((item, index) =>
        asResolved({
          id: `${section.id}-${index}`,
          quote: item.quote,
          author: item.author,
          role: item.role,
          rating: item.rating,
          photo: item.photo,
        })
      )
      .slice(0, limit)
  }

  // Auto mode - fetch from DB with caching
  const cacheKey = `testimonials:${product.slug}:${product.offerType}`
  const cached = cache.get(cacheKey)

  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data.slice(0, limit)
  }

  const results = await fetchTestimonials({
    limit: 24,
    offerSlugs: [product.slug],
    offerTypes: product.offerType ? [product.offerType as string] : undefined,
  })

  cache.set(cacheKey, { data: results, timestamp: Date.now() })

  return results.slice(0, limit)
}