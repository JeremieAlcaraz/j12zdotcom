import { closeSync, existsSync, mkdirSync, mkdtempSync, openSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { assertIsolated, assertOfflineWorks, LOCAL_DATABASE, LOCAL_STRIPE_KEY, LOCAL_WEBHOOK_SECRET, offline } from './isolation'
import { startMailbox } from './mailbox'

const ROOT = resolve(import.meta.dir, '../../../..')

const freePort = () => new Promise<number>(done => {
  const server = createServer().listen(0, '127.0.0.1', () => {
    const { port } = server.address() as { port: number }
    server.close(() => done(port))
  })
})

/** Les journaux restent sur le Mac, mais un lien ou une clé n'a rien à y faire. */
export const withoutSecrets = (text: string, secrets: string[]) => secrets
  .filter(Boolean)
  .reduce((result, secret) => result.replaceAll(secret, '…'), text)
  .replace(/\b(token|secret|password|cookie|authorization|signature)(["']?\s*[=:]\s*["']?)(?:Bearer\s+)?[^\s"'&,;]+/gi, '$1$2…')
  .replace(/(\/reset-password\/)[^\s?"']+/g, '$1…')

async function waitFor(name: string, url: string, logPath: string, seconds: number) {
  for (let attempt = 0; attempt < seconds * 5; attempt++) {
    if (await fetch(url, { signal: AbortSignal.timeout(20_000) }).then(response => response.ok, () => false)) return
    await Bun.sleep(200)
  }
  throw new Error(`${name} ne démarre pas :\n${readFileSync(logPath, 'utf8').slice(-2000)}`)
}

/** Répond comme Stripe à la création d'un client ou d'un paiement, et au changement d'une adresse. Rien d'autre n'est accepté. */
function startFakeStripe() {
  const sessions: Record<string, string>[] = []
  const customers: Record<string, string>[] = []
  const unexpected: string[] = []
  /** Paiements connus de Stripe, relus par « Mes commandes » et par la facture. */
  const charges: Record<string, { amount_refunded: number; refunded: boolean }> = {}
  const server = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    async fetch(request) {
      const { pathname } = new URL(request.url)
      if (pathname === '/favicon.ico') return new Response(null, { status: 204 })
      if (pathname.startsWith('/payer/')) {
        return new Response('<!doctype html><title>Faux Stripe</title><h1>Page de paiement locale</h1>', { headers: { 'content-type': 'text/html' } })
      }
      const hasLocalKey = request.headers.get('authorization') === `Bearer ${LOCAL_STRIPE_KEY}`
      const charge = charges[pathname.match(/^\/v1\/payment_intents\/(\w+)$/)?.[1] ?? '']
      if (hasLocalKey && request.method === 'GET' && charge) {
        return Response.json({ object: 'payment_intent', latest_charge: { object: 'charge', created: Math.floor(Date.now() / 1000), payment_method_details: { type: 'card' }, ...charge } })
      }
      const customer = pathname.match(/^\/v1\/customers(?:\/cus_parcours_(\d+))?$/)
      if (hasLocalKey && request.method === 'POST' && customer) {
        const fields = Object.fromEntries(new URLSearchParams(await request.text()))
        const index = customer[1] ? Number(customer[1]) - 1 : customers.length
        customers[index] = { ...customers[index], ...fields }
        return Response.json({ id: `cus_parcours_${index + 1}`, object: 'customer' })
      }
      const isAllowed = hasLocalKey && request.method === 'POST' && pathname === '/v1/checkout/sessions'
      if (!isAllowed) {
        unexpected.push(`${request.method} ${pathname}`)
        return Response.json({ error: { type: 'invalid_request_error', message: 'Refusé par le faux Stripe' } }, { status: 400 })
      }
      // « live » comme un vrai paiement : une facture n'est créée que pour lui. Le numéro n'existe que sur ce faux Stripe.
      const id = `cs_live_parcours_${sessions.length + 1}`
      sessions.push({ id, ...Object.fromEntries(new URLSearchParams(await request.text())) })
      return Response.json({ id, object: 'checkout.session', url: new URL(`/payer/${id}`, request.url).href })
    },
  })
  return { port: server.port!, sessions, customers, charges, unexpected, stop: () => server.stop(true) }
}

/** Base, core et site jetables sur 127.0.0.1, avec faux Stripe et boîte mail en mémoire. */
export async function startStack() {
  assertOfflineWorks()
  const surreal = Bun.which('surreal')
  if (!surreal) throw new Error('Le programme surreal est introuvable')

  const logs = mkdtempSync(join(tmpdir(), 'parcours-'))
  const cleanups: (() => unknown)[] = [() => rmSync(logs, { recursive: true, force: true })]
  const stop = () => { for (const cleanup of cleanups.splice(0).reverse()) cleanup() }
  process.once('exit', stop)

  try {
    const [databasePort, corePort, webPort] = await Promise.all([freePort(), freePort(), freePort()])
    const mailbox = await startMailbox()
    cleanups.push(mailbox.stop)
    const stripe = startFakeStripe()
    cleanups.push(stripe.stop)

    // Une seule adresse pour le navigateur, comme sur le vrai site : /api et /stripe/webhook vont à core.
    const relayed: string[] = []
    const gateway = Bun.serve<{ upstream: WebSocket }>({
      port: 0,
      hostname: '127.0.0.1',
      idleTimeout: 120,
      async fetch(request, server) {
        const { pathname, search } = new URL(request.url)
        const protocol = request.headers.get('sec-websocket-protocol')
        if (protocol) {
          // Canal de rechargement de Vite : sans lui, la page se recharge en boucle.
          const upstream = new WebSocket(`ws://127.0.0.1:${webPort}${pathname}${search}`, protocol)
          server.upgrade(request, { data: { upstream }, headers: { 'sec-websocket-protocol': protocol } })
          return
        }
        const port = pathname.startsWith('/api/') || pathname.startsWith('/stripe/webhook') ? corePort : webPort
        const target = `${new Date().toISOString()} ${request.method} ${pathname}`
        const response = await fetch(`http://127.0.0.1:${port}${pathname}${search}`, {
          method: request.method, headers: request.headers, body: request.body, redirect: 'manual',
        }).catch((error: Error & { code?: string }) => {
          // Sans cela, Bun répond 500 à la place du serveur, et l'erreur semble venir de lui.
          relayed.push(`${target} : le relais n'a pas eu de réponse (${error.code ?? error.name})`)
          return new Response('Relais de test : pas de réponse du serveur', { status: 502 })
        })
        if (response.status >= 500) relayed.push(`${target} : ${response.status}`)
        const headers = new Headers(response.headers)
        headers.delete('content-encoding')
        headers.delete('content-length')
        return new Response(response.body, { status: response.status, headers })
      },
      websocket: {
        open(socket) {
          socket.data.upstream.onmessage = event => void socket.send(String(event.data))
          socket.data.upstream.onclose = () => socket.close()
        },
        message() {},
        close(socket) { socket.data.upstream.close() },
      },
    })
    cleanups.push(() => gateway.stop(true))
    const siteUrl = `http://127.0.0.1:${gateway.port}`

    // Environnement écrit en entier : rien n'est repris du terminal ni d'un .env.
    const env: Record<string, string> = {
      PATH: process.env.PATH ?? '', HOME: process.env.HOME ?? '', TMPDIR: process.env.TMPDIR ?? '/tmp',
      NODE_ENV: 'development', ASTRO_TELEMETRY_DISABLED: '1',
      DATABASE_URL: `ws://127.0.0.1:${databasePort}/rpc`, DATABASE_NAMESPACE: LOCAL_DATABASE, DATABASE_NAME: LOCAL_DATABASE,
      DATABASE_USER: 'root', DATABASE_PASSWORD: 'root',
      PORT: String(corePort), CORE_INTERNAL_BASE_URL: `http://127.0.0.1:${corePort}`, PUBLIC_CORE_URL: '/api',
      PUBLIC_SITE_ORIGIN: siteUrl, PUBLIC_AUTH_BASE_URL: siteUrl, BETTER_AUTH_URL: siteUrl, BETTER_AUTH_TRUSTED_ORIGINS: siteUrl,
      BETTER_AUTH_SECRET: crypto.randomUUID() + crypto.randomUUID(),
      EMAIL_PROVIDER: 'maildev', EMAIL_TRANSPORT: 'smtp', EMAIL_FROM: 'parcours@example.com', SMTP_HOST: '127.0.0.1', SMTP_PORT: String(mailbox.port),
      STRIPE_SECRET_KEY_TEST: LOCAL_STRIPE_KEY, STRIPE_WEBHOOK_SECRET_TEST: LOCAL_WEBHOOK_SECRET, PARCOURS_STRIPE_PORT: String(stripe.port),
      NTFY_ENABLED: 'false', TELEGRAM_MIRROR_ENABLED: 'false', CALENDAR_ENABLED: 'false', COMMENT_CAPTCHA_ENABLED: 'false',
      // Vendeur inventé : seule la clé de contrôle du SIRET est juste.
      INVOICES_ENABLED: 'true', INVOICE_SELLER_NAME: 'Vendeur Fictif EI', INVOICE_SELLER_ADDRESS: '1 rue Inventée|00000 Nulle-Part', INVOICE_SELLER_SIRET: '12345678900007',
      EVENT_REMINDERS_CRON_ENABLED: 'false', EVENT_ATTENDANCE_CREDIT_CRON_ENABLED: 'false',
    }
    assertIsolated(env, databasePort)

    const start = (name: string, command: string[], cwd: string, extra: Record<string, string> = {}) => {
      const logPath = join(logs, `${name}.log`)
      const log = openSync(logPath, 'w')
      const child = Bun.spawn(offline(command), { cwd: join(ROOT, cwd), env: { ...env, ...extra }, stdout: log, stderr: log })
      closeSync(log)
      cleanups.push(() => child.kill())
      return { child, logPath }
    }

    const database = start('base', [surreal, 'start', '--no-banner', '--log', 'none', '--user', 'root', '--pass', 'root', '--bind', `127.0.0.1:${databasePort}`, 'memory'], '.')
    await waitFor('La base', `http://127.0.0.1:${databasePort}/health`, database.logPath, 10)

    const web = start('site', ['node', '--import', join(import.meta.dir, 'stripe-local.mjs'), 'node_modules/astro/astro.js', 'dev', '--port', String(webPort)], 'apps/web')
    const schemas = start('schemas', [process.execPath, '--no-env-file', 'src/surreal/init.ts'], 'packages/db')
    if (await schemas.child.exited !== 0) throw new Error(`Schémas refusés :\n${readFileSync(schemas.logPath, 'utf8').slice(-2000)}`)
    const core = start('core', [process.execPath, '--no-env-file', '--preload', join(import.meta.dir, 'stripe-local-core.ts'), 'src/index.ts'], 'apps/core')
    await Promise.all([
      waitFor('Core', `http://127.0.0.1:${corePort}/api/health`, core.logPath, 20),
      waitFor('Le site', `http://127.0.0.1:${webPort}/auth/signin`, web.logPath, 90),
    ])

    Object.assign(process.env, Object.fromEntries(Object.entries(env).filter(([name]) => name.startsWith('DATABASE_'))))
    const { closeClient, createClient } = await import('@jeremie/db')
    const db = await createClient()
    cleanups.push(() => void closeClient())
    // Comme en ligne, les tables des factures et des adresses, et les champs des liens, viennent seulement de leur migration.
    await (await import('../../../../packages/db/migrations/2026-12-28-invoices')).default.up(db)
    await (await import('../../../../packages/db/migrations/2026-12-28-billing-profiles')).default.up(db)
    await (await import('../../../../packages/db/migrations/2026-12-30-public-profile-link-fields')).default.up(db)
    const [users] = await db.query<[unknown[]]>('SELECT VALUE id FROM user')
    if (users.length) throw new Error('Parcours refusé : la base contient déjà des comptes')

    const log = (name: string) => readFileSync(join(logs, `${name}.log`), 'utf8')
    /** Garde les journaux de cet essai dans tmp/, ignoré par git, et rend le chemin du dossier. */
    const keepLogs = (secrets: string[] = []) => {
      const folder = join(ROOT, 'tmp/parcours', new Date().toISOString().replace(/[:.]/g, '-'))
      mkdirSync(folder, { recursive: true })
      const hidden = [env.BETTER_AUTH_SECRET!, LOCAL_STRIPE_KEY, LOCAL_WEBHOOK_SECRET, ...secrets]
      for (const name of ['core', 'site', 'base']) {
        if (existsSync(join(logs, `${name}.log`))) writeFileSync(join(folder, `${name}.log`), withoutSecrets(log(name), hidden))
      }
      writeFileSync(join(folder, 'relais.log'), withoutSecrets(relayed.join('\n') || 'Aucune erreur 5xx passée par le relais.', hidden) + '\n')
      return folder
    }
    return { siteUrl, db, mails: mailbox.mails, stripe, stop, log, keepLogs }
  } catch (error) {
    stop()
    throw error
  }
}
