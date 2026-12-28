// Chargé avant le site (node --import) : les appels à api.stripe.com arrivent sur le faux Stripe local.
import http from 'node:http'
import https from 'node:https'
import { syncBuiltinESMExports } from 'node:module'

const port = Number(process.env.PARCOURS_STRIPE_PORT)
if (!port) throw new Error('PARCOURS_STRIPE_PORT manquant')

const request = https.request
https.request = (options, ...rest) => {
  if (options?.host !== 'api.stripe.com') return request(options, ...rest)
  const local = http.request({ ...options, protocol: 'http:', host: '127.0.0.1', port, agent: undefined }, ...rest)
  // Le client Stripe attend la fin de la poignée de main TLS avant d'écrire.
  local.once('socket', socket => socket.once('connect', () => socket.emit('secureConnect')))
  return local
}
syncBuiltinESMExports()
