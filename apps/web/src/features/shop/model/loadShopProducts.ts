import { getCollection } from 'astro:content'
import { isPublicContent } from '@/content/visibility'
import { mapAstroOffersToShopProducts } from './astro.mapper'
import { applyOfferPriceOverrides, loadActiveOfferPriceOverrides } from './runtimePrice'
import type { ShopProduct } from './types'

/** Offres publiées, avec leur prix actif. En local seulement, s'y ajoutent les produits de test. */
export async function loadShopProducts(page: string): Promise<ShopProduct[]> {
  const entries = await getCollection('offers', ({ data }) =>
    isPublicContent({ editorialStatus: data.editorialStatus, lifecycleStatus: data.lifecycleStatus })
  )
  let products = mapAstroOffersToShopProducts(entries)

  try {
    products = applyOfferPriceOverrides(products, await loadActiveOfferPriceOverrides())
  } catch (error) {
    console.warn(`[${page}] failed to load active DB price overrides, fallback to frontmatter`, error)
  }

  if (import.meta.env.DEV) {
    const { TEST_PRODUCTS } = await import('../content/testProducts')
    products = [...products, ...TEST_PRODUCTS]
  }

  return products
}
