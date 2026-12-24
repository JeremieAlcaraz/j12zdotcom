import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { OFFER_TYPES, PRICE_TYPES } from '../../content/model.ts'
import { getProductPageConfig } from './content/productPageConfig.ts'
import { NOTION_OFFERS } from './content/notionOffers.ts'
import { buildShopOfferSchema } from './lib/offerSchema.ts'
import { listOfferSitemapUrls } from './lib/offerSitemapUrls.ts'
import { formatOfferPrice, isPurchasableOnline } from './model/price.ts'
import { applyOfferPriceOverrides } from './model/runtimePrice.ts'
import { getShopEntryId, groupProductsByEntry } from './model/shopEntries.ts'

const webRoot = join(import.meta.dir, '../../..')
const offersDir = join(webRoot, 'src/content/generated/j12z-content/prod/offers')
const readOffer = (slug) => matter(readFileSync(join(offersDir, `${slug}.md`), 'utf8')).data
const slugs = readdirSync(offersDir).map((file) => file.replace(/\.mdx?$/, ''))
const plain = (value) => value.replaceAll('\u00a0', ' ')

describe('shop prices', () => {
  it('formats fixed, starting, free and quote prices', () => {
    expect(plain(formatOfferPrice(25, '€'))).toBe('25 €')
    expect(plain(formatOfferPrice(1000, '€', 'from'))).toBe('À partir de 1 000 €')
    expect(formatOfferPrice(0, '€')).toBe('Gratuit')
    expect(formatOfferPrice(0, '€', 'quote')).toBe('Sur devis')
  })

  it('only sells public-price products online', () => {
    expect(isPurchasableOnline({ type: 'product' })).toBe(true)
    expect(isPurchasableOnline({ type: 'product', priceType: 'quote' })).toBe(false)
    expect(isPurchasableOnline({ type: 'service', priceType: 'from' })).toBe(false)
  })

  it('never lets a database price replace a quote, and keeps the starting price wording', () => {
    const [quote, from] = applyOfferPriceOverrides(
      [
        { slug: 'a', priceType: 'quote', price: 'Sur devis', priceValue: 0 },
        { slug: 'b', priceType: 'from', price: '', priceValue: 0 },
      ],
      { a: { priceValue: 0, currency: '€' }, b: { priceValue: 100, currency: '€' } },
    )
    expect(quote.price).toBe('Sur devis')
    expect(plain(from.price)).toBe('À partir de 100 €')
  })

  it('refuses checkout from the content before any database or Stripe access', () => {
    const source = readFileSync(join(webRoot, 'src/pages/bff/checkout.ts'), 'utf8')
    const guard = source.indexOf('!isPurchasableOnline(entry.data)')
    expect(guard).toBeGreaterThan(-1)
    expect(guard).toBeLessThan(source.indexOf('createRepositories()'))
    expect(guard).toBeLessThan(source.indexOf('stripe.checkout.sessions.create'))
  })
})

describe('shop listing', () => {
  it('shows every published offer exactly once', () => {
    const products = slugs.map((slug) => ({ slug, offerType: readOffer(slug).offerType }))
    const listed = groupProductsByEntry(products).flatMap((group) => group.products.map((product) => product.slug))
    expect(listed.sort()).toEqual([...slugs].sort())
    for (const offerType of OFFER_TYPES) expect(getShopEntryId({ offerType })).toBeTruthy()
  })

  it('compares existing offers at the validated prices', () => {
    for (const offer of NOTION_OFFERS) expect(slugs).toContain(offer.slug)
    expect(NOTION_OFFERS.map((offer) => offer.price)).toEqual(['100 €', '420 €', 'À partir de 1 000 €', 'Sur devis'])
  })
})

describe('integration and coaching offers', () => {
  it.each(['integration-notion', 'coaching-notion'])('%s is published with a declarative page and a cover', (slug) => {
    const data = readOffer(slug)
    expect(data.editorialStatus).toBe('published')
    expect(OFFER_TYPES).toContain(data.offerType)
    expect(PRICE_TYPES).toContain(data.priceType)
    expect(data.title.split(/\s+/).length).toBeLessThanOrEqual(3)
    expect(existsSync(join(webRoot, 'public', data.cover))).toBe(true)
    expect(getProductPageConfig({ slug })?.layout).toBe('editorial')
  })

  it('never offers a checkout on the integration page', () => {
    expect(JSON.stringify(getProductPageConfig({ slug: 'integration-notion' }))).not.toContain('"checkout"')
  })

  it('exposes only the single-session payment link', () => {
    const links = JSON.stringify(getProductPageConfig({ slug: 'coaching-notion' })).match(/buy\.stripe\.com\/\w+/g)
    expect(links).toEqual(['buy.stripe.com/bJeaEP1L569m9wFgsb7ok0a'])
  })
})

describe('shop SEO', () => {
  it('lists published offers for the sitemap', () => {
    const urls = listOfferSitemapUrls(offersDir, 'https://example.test')
    expect(urls).toContain('https://example.test/shop/integration-notion')
    expect(urls).toHaveLength(slugs.length)
  })

  it('omits any price from the structured data of a quote', () => {
    const base = { slug: 'x', title: 'X', description: 'x', cover: '/x.webp', currency: '€', type: 'service', priceValue: 0 }
    expect(buildShopOfferSchema({ ...base, offerType: 'integration', priceType: 'quote' }).offers).toBeUndefined()
    expect(buildShopOfferSchema({ ...base, offerType: 'formation', priceType: 'from', priceValue: 1000 })).toMatchObject({
      '@type': 'Course',
      offers: { lowPrice: 1000, priceCurrency: 'EUR' },
    })
  })
})
