import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

// Aucun appel réel : ni base, ni Stripe, ni core.
const sessions = []
const CONTENT = { 'coaching-notion': { type: 'service', priceType: 'from' }, 'formation-notion': { type: 'service', priceType: 'from' } }
let coachingCents = 10000
let priceVersions = []
/** Null : la table des adresses n'existe pas encore. */
let profile = null
let customersDown = false
const customers = new Map()
const savedCustomers = []
const address = { name: 'Lou Fictif', address: '12 rue des Exemples', postalCode: '75000', city: 'Paris' }
mock.module('astro:content', () => ({ getEntry: async (_, slug) => CONTENT[slug] && { data: CONTENT[slug] } }))
mock.module('@jeremie/db', () => ({
  createRepositories: async () => ({
    billingProfiles: {
      get: async () => profile,
      saveStripeCustomer: async (userId, mode, id) => { savedCustomers.push([userId, mode, id]) },
    },
    offers: { getBySlug: async (slug) => ({ slug, name: slug, type: CONTENT[slug]?.type ?? 'product', currency: 'EUR', priceCents: slug === 'coaching-notion' ? coachingCents : 2500 }) },
  }),
  createClient: async () => ({ query: async () => [priceVersions] }),
}))
mock.module('@features/shop/lib/stripe', () => ({
  stripeMode: 'test',
  stripe: { customers: { create: async (params, { idempotencyKey }) => {
    if (customersDown) throw new Error('stripe unavailable')
    // Comme Stripe : la même clé rend le même client.
    if (!customers.has(idempotencyKey)) customers.set(idempotencyKey, { id: `cus_${customers.size + 1}`, params })
    return customers.get(idempotencyKey)
  } }, checkout: { sessions: { create: async (input) => {
    if (input.customer === 'cus_efface') throw Object.assign(new Error('No such customer'), { code: 'resource_missing', param: 'customer' })
    sessions.push(input)
    return { url: 'https://checkout.example/session' }
  } } } },
}))

const { POST } = await import('../../pages/bff/checkout')
const { openCheckout } = await import('./lib/openCheckout')
const { safeRedirectPath } = await import('../auth/ui/safeRedirectPath')
const realFetch = globalThis.fetch
let sessionReply

const checkout = (slug, cookie) => POST({
  request: new Request('https://site.example/bff/checkout', {
    method: 'POST',
    headers: cookie ? { cookie } : {},
    body: JSON.stringify({ slug }),
  }),
})

describe('/bff/checkout', () => {
  beforeEach(() => {
    sessions.length = 0
    savedCustomers.length = 0
    customers.clear()
    profile = null
    customersDown = false
    sessionReply = () => Response.json({ user: { id: 'user:connecte', email: 'lou@example.com', name: 'Lou' } })
    globalThis.fetch = async () => sessionReply()
  })
  afterEach(() => { globalThis.fetch = realFetch })

  it('refuse le Ticket Violet sans compte connecté', async () => {
    expect((await checkout('ticket-violet')).status).toBe(401)
    sessionReply = () => Response.json(null)
    expect((await checkout('ticket-violet', 'session=expiree')).status).toBe(401)
    expect(sessions).toHaveLength(0)
  })

  it('relie le paiement du Ticket Violet au compte connecté', async () => {
    expect((await checkout('ticket-violet', 'session=ok')).status).toBe(200)
    expect(sessions[0]?.metadata.buyerUserId).toBe('user:connecte')
    expect(sessions[0]?.success_url).toEndWith('&offre=ticket-violet')
  })

  it('n’ouvre aucun paiement quand la connexion ne peut pas être vérifiée', async () => {
    sessionReply = () => new Response('', { status: 500 })
    expect((await checkout('ticket-violet', 'session=ok')).status).toBe(503)
    expect(sessions).toHaveLength(0)
  })

  it.each(['ticket-violet', 'template-notion', 'autre-offre'])('exige un compte pour acheter %s, et y relie la commande', async (slug) => {
    expect((await checkout(slug)).status).toBe(401)
    expect(sessions).toHaveLength(0)
    expect((await checkout(slug, 'session=ok')).status).toBe(200)
    expect(sessions[0]?.metadata).toMatchObject({ productSlug: slug, productName: slug, buyerUserId: 'user:connecte' })
  })

  it('vend une session de coaching à 100 €, reliée au compte, même avec un ancien prix en base', async () => {
    priceVersions = [{ stripe_price_id: 'price_ancien_260', version: 1 }]
    try {
      expect((await checkout('coaching-notion')).status).toBe(401)
      expect((await checkout('coaching-notion', 'session=ok')).status).toBe(200)
      expect(sessions).toHaveLength(1)
      expect(sessions[0].line_items[0].price).toBeUndefined()
      expect(sessions[0].line_items[0].price_data).toMatchObject({ currency: 'eur', unit_amount: 10000, product_data: { name: 'Coaching Notion · 1 session' } })
      expect(sessions[0].metadata).toMatchObject({ productName: 'Coaching Notion · 1 session', buyerUserId: 'user:connecte' })
      coachingCents = 26000
      expect((await checkout('coaching-notion', 'session=ok')).status).toBe(409)
      expect((await checkout('formation-notion', 'session=ok')).status).toBe(400)
      expect(sessions).toHaveLength(1)
    } finally {
      coachingCents = 10000
      priceVersions = []
    }
  })

  it('demande l’adresse au premier achat seulement, et la garde chez Stripe', async () => {
    profile = { address: null, stripeCustomers: {} }
    await checkout('ticket-violet', 'session=ok')
    expect(sessions[0]).toMatchObject({
      customer: 'cus_1', billing_address_collection: 'required', customer_update: { address: 'auto', name: 'auto' },
      saved_payment_method_options: { payment_method_save: 'enabled' },
    })
    expect(savedCustomers).toEqual([['user:connecte', 'test', 'cus_1']])

    profile = { address, stripeCustomers: { test: 'cus_1', live: 'cus_reel' } }
    await checkout('ticket-violet', 'session=ok')
    expect(sessions[1]).toMatchObject({ customer: 'cus_1', billing_address_collection: 'auto' })
    expect(sessions[1].customer_update).toBeUndefined()
    expect(customers.size).toBe(1)
    // Link et les autres moyens de paiement restent ceux du compte Stripe.
    for (const session of sessions) expect(session.payment_method_types).toBeUndefined()
  })

  it('ne crée qu’un client pour deux achats lancés ensemble', async () => {
    profile = { address: null, stripeCustomers: {} }
    await Promise.all([checkout('ticket-violet', 'session=ok'), checkout('template-notion', 'session=ok')])
    expect(sessions.map(({ customer }) => customer)).toEqual(['cus_1', 'cus_1'])
  })

  it('recrée le client effacé depuis Stripe, avec l’adresse du compte', async () => {
    profile = { address, stripeCustomers: { test: 'cus_efface' } }
    expect((await checkout('ticket-violet', 'session=ok')).status).toBe(200)
    expect(sessions[0].customer).toBe('cus_1')
    expect([...customers.values()][0].params).toMatchObject({ email: 'lou@example.com', name: 'Lou Fictif', address: { line1: '12 rue des Exemples', city: 'Paris' } })
    expect(savedCustomers).toEqual([['user:connecte', 'test', 'cus_1']])
  })

  it('laisse acheter sans client Stripe, et sans demander une adresse qui ne serait pas gardée', async () => {
    await checkout('ticket-violet', 'session=ok')
    expect(sessions[0].customer).toBeUndefined()
    expect(sessions[0].billing_address_collection).toBeUndefined()
    profile = { address: null, stripeCustomers: {} }
    customersDown = true
    expect((await checkout('ticket-violet', 'session=ok')).status).toBe(200)
    expect(sessions[1].customer).toBeUndefined()
    expect(sessions[1].billing_address_collection).toBe('required')
  })

  it('passe par la connexion puis revient sur la page de l’achat', async () => {
    const page = { pathname: '/shop/template-notion', search: '?rayon=notion', href: '' }
    globalThis.window = { location: page }
    try {
      globalThis.fetch = async () => Response.json({ error: 'Connecte-toi' }, { status: 401 })
      await openCheckout('template-notion')
      const redirect = new URL(page.href, 'https://site.example').searchParams.get('redirect')
      expect(page.href).toStartWith('/auth/signin?')
      expect(safeRedirectPath(redirect, '/', 'https://site.example')).toBe('/shop/template-notion?rayon=notion')
    } finally {
      delete globalThis.window
    }
  })

  it.each(['https://autre.example/x', '//autre.example', '/\\autre.example', '/.//autre.example', 'javascript:alert(1)', '', null])(
    'refuse de revenir vers %p',
    (input) => { expect(safeRedirectPath(input, '/', 'https://site.example')).toBe('/') },
  )
})
