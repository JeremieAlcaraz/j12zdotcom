import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test'

// Aucun appel réel : ni base, ni Stripe, ni core.
const sessions = []
mock.module('astro:content', () => ({ getEntry: async () => undefined }))
mock.module('@jeremie/db', () => ({
  createRepositories: async () => ({
    offers: { getBySlug: async (slug) => ({ slug, name: slug, type: 'product', currency: 'EUR', priceCents: 2500 }) },
  }),
  createClient: async () => ({ query: async () => [[]] }),
}))
mock.module('@features/shop/lib/stripe', () => ({
  stripe: { checkout: { sessions: { create: async (input) => {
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
    sessionReply = () => Response.json({ user: { id: 'user:connecte' } })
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
