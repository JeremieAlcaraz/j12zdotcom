import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { OFFER_TYPES, PRICE_TYPES } from '../../content/model.ts'
import { getProductPageConfig } from './content/productPageConfig.ts'
import { formationNotionConfig } from './content/pages/formation-notion.page.ts'
import { buildShopLanding, getLandingTestimonials } from './content/shopLanding.ts'
import { LANDING_CALL_IMAGE, LANDING_HERO_IMAGE, LANDING_TILE_IMAGES } from './content/shopLandingImages.ts'
import { buildShopOfferSchema } from './lib/offerSchema.ts'
import { listOfferSitemapUrls } from './lib/offerSitemapUrls.ts'
import { formatOfferPrice, isPurchasableOnline } from './model/price.ts'
import { applyOfferPriceOverrides } from './model/runtimePrice.ts'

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

describe('shop landing', () => {
  const products = slugs.map((slug) => {
    const { title, price, priceType, currency } = readOffer(slug)
    return { slug, title, priceValue: price, priceType, currency }
  })
  const landing = buildShopLanding(products)

  it('links every published offer', () => {
    const linked = new Set([
      ...landing.learnRows.map((row) => row.href),
      ...landing.needs.map((need) => need.href),
      landing.integration.href,
      landing.ticket.href,
    ])
    expect([...linked].sort()).toEqual(slugs.map((slug) => `/shop/${slug}`).sort())
  })

  it('shows the validated prices', () => {
    expect(landing.learnRows.map((row) => plain(row.price))).toEqual(['100 €', '420 €', 'dès 1 000 €', 'dès 3 000 €'])
    expect(plain(landing.learnTeaser)).toBe('Dès 100 €')
    expect(landing.integration.price).toBe('Sur devis')
    expect(plain(landing.ticket.price)).toBe('25 €')
    expect(landing.needs).toHaveLength(5)
  })

  it('drops an unpublished offer instead of linking to a redirect', () => {
    const partial = buildShopLanding(products.filter((product) => product.slug !== 'integration-notion'))
    expect(partial.integration).toBeNull()
    expect(partial.needs.map((need) => need.id)).not.toContain('deleguer')
  })

  it('has a file and an alternative text for every image slot', () => {
    for (const image of [LANDING_HERO_IMAGE, ...Object.values(LANDING_TILE_IMAGES), LANDING_CALL_IMAGE]) {
      expect(existsSync(join(webRoot, 'public', image.src))).toBe(true)
      expect(image.alt).not.toBe('')
    }
  })

  it('quotes the testimonials verbatim and marks the cuts', () => {
    const source = formationNotionConfig.sections.find((section) => section.type === 'testimonials').content.items
    const quotes = getLandingTestimonials()
    expect(quotes).toHaveLength(3)
    for (const { author, quote } of quotes) {
      const full = source.find((item) => item.author === author).quote
      const excerpt = quote.replace(/^\[…\]\u00a0|\u00a0\[…\]$/g, '')
      expect(full).toContain(excerpt)
      expect(quote.startsWith('[…]')).toBe(!full.startsWith(excerpt))
      expect(quote.endsWith('[…]')).toBe(!full.endsWith(excerpt))
    }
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
