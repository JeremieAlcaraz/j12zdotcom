import { siteConfig } from '@site/config/siteConfig'
import type { ShopProduct } from '@features/shop/model/types'

const CURRENCY_CODES: Record<string, string> = { '€': 'EUR', $: 'USD' }

/** Schema.org de la fiche : uniquement ce que la page affiche déjà (ni avis, ni durée, ni promesse). */
export function buildShopOfferSchema(product: ShopProduct): Record<string, unknown> {
  const { baseUrl } = siteConfig.site
  const url = `${baseUrl}/shop/${product.slug}`
  const person = { '@type': 'Person', name: 'Jérémie Alcaraz', url: baseUrl }
  const priceCurrency = CURRENCY_CODES[product.currency] ?? product.currency

  const offers =
    product.priceType === 'quote'
      ? undefined
      : product.priceType === 'from'
        ? { '@type': 'AggregateOffer', lowPrice: product.priceValue, priceCurrency, url }
        : { '@type': 'Offer', price: product.priceValue, priceCurrency, url }

  const common = {
    '@context': 'https://schema.org',
    name: product.title,
    description: product.metaDescription ?? product.description,
    url,
    image: new URL(product.cover, baseUrl).href,
    ...(offers ? { offers } : {}),
  }

  if (product.type === 'product') return { ...common, '@type': 'Product' }
  return { ...common, '@type': product.offerType === 'formation' ? 'Course' : 'Service', provider: person }
}
