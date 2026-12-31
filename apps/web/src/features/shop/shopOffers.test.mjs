import { describe, expect, it } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'
import { OFFER_TYPES, PRICE_TYPES } from '../../content/model.ts'
import { getProductPageConfig } from './content/productPageConfig.ts'
import { buildCommunicationQuestions, COMMUNICATION_DELIVERABLES, COMMUNICATION_STEPS, COMMUNICATION_TEAM } from './content/communicationIa.ts'
import { CLIENT_REVIEWS } from './content/clientReviews.ts'
import { FREE_TICKET } from './content/freeTicket.ts'
import { buildShopLanding, getLandingTestimonials } from './content/shopLanding.ts'
import { AI_LEVELS } from './content/accompagnementIa.ts'
import { PAST_WORKSHOPS, PUBLIC_HELP, WORKSHOPS, WORKSHOPS_HREF } from './content/ateliersIa.ts'
import { buildCoachingPlans, buildCoachingQuestions, COACHING_STEPS } from './content/coachingNotion.ts'
import { buildFormationQuestions, FORMATION_PARTS, FORMATION_STEPS } from './content/formationNotion.ts'
import { INTEGRATION_STEPS } from './content/integrationNotion.ts'
import {
  COACHING_IMAGES,
  COMMUNICATION_HERO_IMAGE,
  COMMUNICATION_IMAGES,
  FORMATION_IMAGES,
  LANDING_AI_IMAGES,
  LANDING_BEFORE_AFTER_IMAGE,
  LANDING_CALL_IMAGE,
  LANDING_DOOR_IMAGES,
  LANDING_HERO_IMAGE,
  LANDING_STEP_IMAGES,
  LANDING_TILE_IMAGES,
  LANDING_TOPIC_IMAGES,
  WORKSHOP_HERO_IMAGE,
  WORKSHOP_IMAGES,
} from './content/shopLandingImages.ts'
import { TEST_PRODUCTS } from './content/testProducts.ts'
import { buildCatalogue, catalogueHref, listShelves, matchesCatalogue, relatedItems } from './lib/catalogue.ts'
import { buildShopOfferSchema } from './lib/offerSchema.ts'
import { listOfferSitemapUrls } from './lib/offerSitemapUrls.ts'
import { shopReturnHref } from './lib/shopReturn.ts'
import { COACHING_SESSION, formatOfferPrice, isPurchasableOnline } from './model/price.ts'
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
    expect(guard).toBeLessThan(source.indexOf('await openCustomerCheckout('))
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
      ...landing.needs.map((need) => need.href).filter((href) => href !== FREE_TICKET.href),
      landing.integration.href,
      landing.communication.href,
      landing.ticket.href,
    ])
    expect([...linked].sort()).toEqual(slugs.map((slug) => `/shop/${slug}`).sort())
  })

  it('shows the validated prices', () => {
    expect(landing.learnRows.map((row) => plain(row.price))).toEqual(['100 €', '420 €', 'dès 1 000 €'])
    expect(plain(landing.communication.price)).toBe('Dès 3 000 €')
    expect(plain(landing.learnTeaser)).toBe('Dès 100 €')
    expect(landing.integration.price).toBe('Sur devis')
    expect(plain(landing.ticket.price)).toBe('25 €')
    expect(landing.needs).toHaveLength(4)
  })

  it('starts with the free ticket, then the paid one', () => {
    const essay = landing.needs.find((need) => need.id === 'essayer')
    expect(essay).toMatchObject({ offer: 'Ticket Rose', price: 'Gratuit', cta: { href: FREE_TICKET.href } })
    expect(essay.next.href).toBe('/shop/ticket-violet')
    const withoutPaid = buildShopLanding(products.filter((product) => product.slug !== 'ticket-violet'))
    expect(withoutPaid.needs.find((need) => need.id === 'essayer').next).toBeUndefined()
  })

  it('drops an unpublished offer instead of linking to a redirect', () => {
    const partial = buildShopLanding(products.filter((product) => product.slug !== 'integration-notion'))
    expect(partial.integration).toBeNull()
    expect(partial.needs.map((need) => need.id)).not.toContain('deleguer')
  })

  it('has a file and an alternative text for every image slot', () => {
    for (const image of [LANDING_HERO_IMAGE, ...Object.values(LANDING_TILE_IMAGES), ...Object.values(LANDING_TOPIC_IMAGES), LANDING_CALL_IMAGE, LANDING_BEFORE_AFTER_IMAGE, COMMUNICATION_HERO_IMAGE, WORKSHOP_HERO_IMAGE]) {
      expect(existsSync(join(webRoot, 'public', image.src))).toBe(true)
      expect(image.alt).not.toBe('')
    }
  })

  it('has a decorative file for each entry card, AI level, integration step, coaching, formation and communication drawing', () => {
    for (const image of [...Object.values(LANDING_DOOR_IMAGES), ...Object.values(LANDING_AI_IMAGES), ...Object.values(LANDING_STEP_IMAGES), ...Object.values(COACHING_IMAGES), ...Object.values(FORMATION_IMAGES), ...Object.values(COMMUNICATION_IMAGES), ...Object.values(WORKSHOP_IMAGES)]) {
      expect(existsSync(join(webRoot, 'public', image.src))).toBe(true)
      expect(image.alt).toBe('')
    }
  })

  it('quotes whole sentences from the testimonials, word for word', () => {
    const quotes = getLandingTestimonials()
    expect(quotes).toHaveLength(3)
    for (const { author, quote } of quotes) {
      const full = CLIENT_REVIEWS.find((item) => item.author === author).quote
      const start = full.indexOf(quote)
      expect(start).toBeGreaterThanOrEqual(0)
      expect(full.slice(0, start)).toMatch(/^$|[.!?] $/)
      expect(quote).toMatch(/[.!?]$/)
    }
  })
})

describe('accompagnement pages', () => {
  const page = (name) => readFileSync(join(webRoot, `src/pages/accompagnement/${name}.astro`), 'utf8')

  it('keeps AI offers off the Notion page', () => {
    const notion = buildShopLanding(slugs.map((slug) => ({ slug, title: readOffer(slug).title, priceValue: 1 })))
    expect(JSON.stringify([notion.learnRows, notion.needs])).not.toContain('communication-ia')
    expect(notion.communication.href).toBe('/shop/formation-communication-ia')
  })

  it('has four AI levels that are not sold as shop offers', () => {
    expect(AI_LEVELS.map((level) => level.title)).toEqual(['Comprendre', 'Créer ton agent', 'Tester ton idée', 'Construire ton outil'])
    for (const level of AI_LEVELS) expect(slugs).not.toContain(level.id)
  })

  it('gives each page its own title and description', () => {
    const values = ['index', 'notion', 'ia', 'ateliers-ia'].flatMap((name) => page(name).match(/(?:metaTitle|description)="([^"]+)"/g))
    expect(new Set(values).size).toBe(8)
    expect(page('notion')).toContain('accompagnement Notion')
    expect(page('ia')).toContain('agents IA')
  })

  it('presents free AI workshops without any price or paid offer', () => {
    const source = ['ui/AteliersIa.astro', 'content/ateliersIa.ts'].map((file) => readFileSync(join(webRoot, 'src/features/shop', file), 'utf8')).join()
    expect(source).not.toMatch(/€|["'`]\/shop|checkout|stripe/i)
    expect(WORKSHOPS).toHaveLength(3)
    expect(existsSync(join(webRoot, `src/pages${WORKSHOPS_HREF}.astro`))).toBe(true)
    for (const { href } of PUBLIC_HELP) expect(href).toStartWith('https://')
  })

  it('books each dated workshop on its own event page', () => {
    const slugs = WORKSHOPS.flatMap(({ date }) => (date ? [date.slug] : []))
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const slug of slugs) expect(existsSync(join(webRoot, `public/covers/events/${slug}.svg`))).toBe(true)
    expect(readFileSync(join(webRoot, 'src/features/shop/ui/AteliersIa.astro'), 'utf8')).toContain('`/events/${date.slug}`')
  })

  it('links every past AI workshop to a published event', () => {
    for (const { slug } of PAST_WORKSHOPS) {
      const { data } = matter(readFileSync(join(webRoot, `src/content/generated/j12z-content/prod/events/${slug}.md`), 'utf8'))
      expect(data.editorialStatus).toBe('published')
    }
  })

  it('returns from an offer opened directly to the page that presents it', () => {
    expect(shopReturnHref('integration-notion')).toBe('/accompagnement/notion')
    expect(shopReturnHref('formation-communication-ia')).toBe('/accompagnement/ia')
    expect(shopReturnHref('ticket-violet')).toBe('/shop')
  })
})

describe('offers with their own page', () => {
  it.each([
    ['integration-notion', '<IntegrationNotionPage product={current} />'],
    ['coaching-notion', '<CoachingNotionPage product={current} products={products} />'],
    ['formation-notion', '<FormationNotionPage product={current} products={products} />'],
    ['formation-communication-ia', '<CommunicationIaPage product={current} />'],
  ])('%s is published with its own page and a cover', (slug, page) => {
    const data = readOffer(slug)
    expect(data.editorialStatus).toBe('published')
    expect(OFFER_TYPES).toContain(data.offerType)
    expect(PRICE_TYPES).toContain(data.priceType)
    expect(data.title.split(/\s+/).length).toBeLessThanOrEqual(3)
    expect(existsSync(join(webRoot, 'public', data.cover))).toBe(true)
    expect(getProductPageConfig({ slug })).toBeNull()
    expect(readFileSync(join(webRoot, 'src/pages/shop/[slug].astro'), 'utf8')).toContain(page)
  })

  it('never offers a checkout on the integration page', () => {
    const page = readFileSync(join(webRoot, 'src/features/shop/ui/IntegrationNotionPage.astro'), 'utf8')
    expect(page).not.toMatch(/checkout|stripe/i)
    expect(page).toContain('calLink={new URL(DISCOVERY_CALL_URL).pathname.slice(1)}')
  })

  it('explains the integration in five steps, with the moments that belong to the client', () => {
    expect(INTEGRATION_STEPS.map((step) => step.title)).toEqual(['Diagnostiquer', 'Dessiner', 'Installer', 'Automatiser', 'Transmettre'])
    expect(INTEGRATION_STEPS.flatMap((step) => step.tag ?? [])).toEqual(['Tu reçois un devis clair', 'Tu la valides', 'Tu es autonome'])
  })

  it('sells the single session through the site checkout, never a public Stripe link', () => {
    const [session, pack] = buildCoachingPlans('100 €')
    expect(session.cta.href).toBeNull()
    expect(pack.cta.href).toBe('#agenda')
    const page = readFileSync(join(webRoot, 'src/features/shop/ui/CoachingNotionPage.astro'), 'utf8')
    expect(page).toContain('<TicketCheckoutButton client:load slug={product.slug}')
    expect(page + readFileSync(join(webRoot, 'src/features/shop/content/coachingNotion.ts'), 'utf8')).not.toContain('buy.stripe.com')
    expect(readOffer(COACHING_SESSION.slug).price * 100).toBe(COACHING_SESSION.priceCents)
  })

  it('embeds the booking calendar and the structured questions on the sales pages', () => {
    const ui = (name) => readFileSync(join(webRoot, `src/features/shop/ui/${name}.astro`), 'utf8')
    for (const name of ['CoachingNotionPage', 'FormationNotionPage', 'CommunicationIaPage']) {
      expect(ui(name)).toContain('<OfferCall')
      expect(ui(name)).toContain('<OfferQuestions')
    }
    expect(ui('OfferCall')).toContain('calLink={new URL(bookingUrl).pathname.slice(1)}')
    expect(ui('OfferQuestions')).toContain('buildFaqPageSchema(questions)')
    expect(ui('IntegrationNotionPage')).toContain('buildFaqPageSchema(INTEGRATION_QUESTIONS)')
  })

  it('keeps the entrance animation of the sales pages, except with reduced motion', () => {
    const ui = (file) => readFileSync(join(webRoot, 'src/features/shop/ui', file), 'utf8')
    for (const name of ['CoachingNotionPage', 'FormationNotionPage', 'IntegrationNotionPage', 'CommunicationIaPage']) {
      expect(ui(`${name}.astro`)).toMatch(/<div class="[^"]*\boffer-reveal\b/)
    }
    expect(ui('offer-reveal.css')).toMatch(/prefers-reduced-motion: no-preference\) \{\s+\.offer-reveal > \* \{\s+animation: offer-reveal 460ms/)
  })

  it('presents the formation and its financing carefully', () => {
    expect(FORMATION_PARTS.map((part) => part.title)).toEqual(['L’épuration', 'L’architecture', 'La douceur'])
    expect(FORMATION_STEPS).toHaveLength(3)
    const questions = buildFormationQuestions('1 000 €')
    expect(questions[2].question).toBe('Pourquoi « à partir de » 1 000 € ?')
    expect(questions[3].answer).toBe(
      'Oui, c’est possible. Je travaille avec des organismes partenaires certifiés Qualiopi, qui portent la formation et le dossier. La prise en charge dépend de ta situation : on la vérifie ensemble pendant l’appel découverte, avant de commencer.',
    )
    expect(JSON.stringify(questions)).not.toMatch(/CPF/)
  })

  it('presents the AI training with its own calendar, its duo and a careful financing answer', () => {
    expect(readOffer('formation-communication-ia').ctaUrl).toBe('https://cal.com/jeremiealcaraz/rdv-decouverte-communication-ia')
    expect(readFileSync(join(webRoot, 'src/features/shop/ui/CommunicationIaPage.astro'), 'utf8')).toContain('bookingUrl={product.ctaUrl}')
    expect(COMMUNICATION_STEPS.map((step) => step.title)).toEqual(['Cadrer', 'Sécuriser', 'Construire', 'Transmettre'])
    expect(COMMUNICATION_DELIVERABLES).toHaveLength(6)
    for (const { photo } of COMMUNICATION_TEAM) expect(existsSync(join(webRoot, 'public', photo.src))).toBe(true)
    const questions = buildCommunicationQuestions('À partir de 3 000 €')
    expect(questions[3].answer).toStartWith('À partir de 3 000 € pour 3 mois')
    expect(questions[4].answer).toContain('organismes partenaires certifiés Qualiopi, qui portent la formation et le dossier')
    expect(JSON.stringify(questions)).not.toMatch(/CPF|OPCO/)
  })

  it('keeps the coaching prices and conditions', () => {
    const [session, pack] = buildCoachingPlans('100 €')
    expect([session.price, session.detail]).toEqual(['100 €', '1 session d’1 h'])
    expect([pack.price, pack.detail].map(plain)).toEqual(['420 €', '5 sessions, soit 84 € la session'])
    expect(pack.lines[0]).toContain('3 mois')
    expect(COACHING_STEPS).toHaveLength(3)
    expect(buildCoachingQuestions('à partir de 1 000 €')[1].answer).toContain('à partir de 1 000 €')
    expect(buildCoachingQuestions()).toHaveLength(3)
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

describe('shop catalogue', () => {
  const published = slugs.map((slug) => {
    const { title, price, priceType, currency, offerType, themes, excerpt } = readOffer(slug)
    return { slug, title, offerType, priceValue: price, priceType, currency, categories: themes, subtitle: '', description: excerpt }
  })
  const items = buildCatalogue([...published, ...TEST_PRODUCTS])
  const search = (query, shelf = '') => items.filter((item) => matchesCatalogue(item, { shelf, query })).map((item) => item.slug)

  it('lists every published offer once with the free ticket, and hides empty shelves', () => {
    const live = buildCatalogue(published)
    expect(live.map((item) => item.slug).sort()).toEqual([...slugs, 'ticket-rose'].sort())
    expect(listShelves(live).map((shelf) => shelf.id)).toEqual(['formations', 'services', 'evenements'])
    expect(listShelves(items).map((shelf) => shelf.id)).toEqual(['templates', 'formations', 'services', 'evenements'])
  })

  it('shows the free ticket just before the paid one', () => {
    const events = search('', 'evenements')
    expect(events.slice(0, 2)).toEqual(['ticket-rose', 'ticket-violet'])
    expect(items.find((item) => item.slug === 'ticket-rose')).toMatchObject({ price: 'Gratuit', href: FREE_TICKET.href })
    expect(search('ticket rose')).toEqual(expect.arrayContaining(['ticket-rose']))
  })

  it('opens the whole shop with the free ticket, shown once', () => {
    for (const list of [items, buildCatalogue(published)]) {
      expect(list[0]).toMatchObject({ slug: 'ticket-rose', isFree: true })
      expect(list.filter((item) => item.slug === 'ticket-rose')).toHaveLength(1)
    }
    expect(listShelves(items).at(-1).id).toBe('evenements')
  })

  it('offers the free ticket before the purchase on the Ticket Violet page', () => {
    const hero = getProductPageConfig({ slug: 'ticket-violet' }).sections.find((section) => section.type === 'hero')
    expect(hero.content.discover.cta).toMatchObject({ action: 'url', href: FREE_TICKET.href })
  })

  it('filters by shelf and searches without accents, case or word order', () => {
    expect(search('')).toHaveLength(items.length)
    expect(search('', 'services')).toEqual(['integration-notion'])
    expect(search('crm')).toEqual(['test-crm-starter'])
    expect(search('INTEGRATION')).toContain('integration-notion')
    expect(search('notion coaching')).toContain('coaching-notion')
    expect(search('crm', 'services')).toEqual([])
    expect(search('zzz')).toEqual([])
  })

  it('keeps the shelf and the search in a shareable address', () => {
    expect(catalogueHref()).toBe('/shop')
    expect(catalogueHref({ shelf: 'templates', query: ' crm & devis ' })).toBe('/shop?rayon=templates&q=crm+%26+devis')
  })

  it('redirects the former address with its shelf and search', () => {
    const page = readFileSync(join(webRoot, 'src/pages/shop/catalogue.astro'), 'utf8')
    expect(page).toContain('Astro.redirect(`/shop${Astro.url.search}`, 301)')
  })

  it('separates the shop from the coaching page in the menu', () => {
    const menu = readFileSync(join(webRoot, 'src/site/config/navigation.ts'), 'utf8')
    expect(menu).toMatch(/href: '\/shop',\s+label: 'Boutique'/)
    expect(menu).toMatch(/href: '\/accompagnement',\s+label: 'Accompagnement'/)
    expect(menu).not.toContain("S'équiper")
  })

  it('suggests three other offers', () => {
    const related = relatedItems(items, 'test-crm-starter').map((item) => item.slug)
    expect(related).toHaveLength(3)
    expect(related).not.toContain('test-crm-starter')
    expect(related).toContain('integration-notion')
  })

  it('keeps test products out of production and out of the real offers', () => {
    for (const product of TEST_PRODUCTS) {
      expect(product.slug.startsWith('test-')).toBe(true)
      expect(product.test).toBeDefined()
      expect(slugs).not.toContain(product.slug)
    }
    const loader = readFileSync(join(webRoot, 'src/features/shop/model/loadShopProducts.ts'), 'utf8')
    expect(loader).toMatch(/if \(import\.meta\.env\.DEV\) \{\s+const \{ TEST_PRODUCTS \} = await import/)
  })
})
