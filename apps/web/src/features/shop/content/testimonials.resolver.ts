import type { ShopProduct } from '@features/shop/model/types'
import type { ProductPageSection } from '@features/shop/content/productPageConfig'
import { SHOP_TESTIMONIALS, type ShopTestimonial } from '@features/shop/content/testimonials.data'

export type ResolvedTestimonial = {
  id: string
  quote: string
  author: string
  role?: string
  rating: number
  photo?: string
}

const asResolved = (t: { id: string; quote: string; author: string; role?: string; rating: number; photo?: string }): ResolvedTestimonial => ({
  id: t.id,
  quote: t.quote,
  author: t.author,
  role: t.role,
  rating: t.rating,
  photo: t.photo,
})

export const resolveTestimonialsForSection = (
  section: ProductPageSection,
  product: ShopProduct
): ResolvedTestimonial[] => {
  if (section.type !== 'testimonials') return []

  const source = section.content.source
  const limit = source.mode === 'autoByProduct' ? (source.limit ?? 6) : 24

  if (source.mode === 'manual') {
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

  const selected: ShopTestimonial[] = []
  const pushedIds = new Set<string>()

  const bySlug = SHOP_TESTIMONIALS.filter(t => t.offerSlugs?.includes(product.slug))
  for (const t of bySlug) {
    if (pushedIds.has(t.id)) continue
    selected.push(t)
    pushedIds.add(t.id)
    if (selected.length >= limit) return selected.map(asResolved)
  }

  const fallbackToOfferType = source.fallbackToOfferType !== false
  if (fallbackToOfferType && product.offerType) {
    const byType = SHOP_TESTIMONIALS.filter(t => t.offerTypes.includes(product.offerType as 'formation' | 'coaching' | 'ateliers'))
    for (const t of byType) {
      if (pushedIds.has(t.id)) continue
      selected.push(t)
      pushedIds.add(t.id)
      if (selected.length >= limit) break
    }
  }

  return selected.map(asResolved)
}
