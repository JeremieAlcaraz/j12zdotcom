// Comme stripe-local.mjs, pour core : sous Bun, le client Stripe passe par fetch.
const port = Number(process.env.PARCOURS_STRIPE_PORT)
if (!port) throw new Error('PARCOURS_STRIPE_PORT manquant')

const realFetch = globalThis.fetch
globalThis.fetch = Object.assign((input: string | URL | Request, init?: RequestInit) => {
  const url = new URL(input instanceof Request ? input.url : input)
  return url.host === 'api.stripe.com' ? realFetch(`http://127.0.0.1:${port}${url.pathname}${url.search}`, init) : realFetch(input, init)
}, { preconnect: realFetch.preconnect })
