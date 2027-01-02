import { afterAll, beforeAll, describe, expect, test } from 'bun:test'
import Stripe from 'stripe'

import { assertIsolated, findNetworkDoubt, LOCAL_DATABASE, LOCAL_STRIPE_KEY, LOCAL_WEBHOOK_SECRET } from './isolation'
import { clickText, onPage, openBrowser, waitForText, warmUp } from './navigateur'
import { startStack, withoutSecrets } from './stack'

test('refuse une vraie base, un vrai mail ou une vraie clé Stripe', () => {
  const env = {
    DATABASE_URL: 'ws://127.0.0.1:9/rpc', DATABASE_NAME: LOCAL_DATABASE, DATABASE_NAMESPACE: LOCAL_DATABASE,
    EMAIL_PROVIDER: 'maildev', EMAIL_TRANSPORT: 'smtp', SMTP_HOST: '127.0.0.1',
    STRIPE_SECRET_KEY_TEST: LOCAL_STRIPE_KEY, STRIPE_WEBHOOK_SECRET_TEST: LOCAL_WEBHOOK_SECRET,
  }
  expect(() => assertIsolated(env, 9)).not.toThrow()
  for (const [change, reason] of [
    [{ DATABASE_URL: 'ws://acacia:8000/rpc' }, 'base'], [{ DATABASE_URL: 'ws://127.0.0.1:8000/rpc' }, 'base'], [{ DATABASE_NAME: 'dev' }, 'base'],
    [{ EMAIL_PROVIDER: 'gmail' }, 'mail'], [{ SMTP_HOST: 'smtp.gmail.com' }, 'mail'], [{ RESEND_API_KEY: 'x' }, 'mail'],
    [{ STRIPE_SECRET_KEY_LIVE: 'sk_live_x' }, 'Stripe'], [{ STRIPE_SECRET_KEY_TEST: 'sk_test_x' }, 'Stripe'],
  ] as const) {
    expect(() => assertIsolated({ ...env, ...change } as Record<string, string>, 9)).toThrow(reason)
  }
})

test('sous Linux, refuse au moindre doute sur le réseau', () => {
  const head = 'Inter-|   Receive\n face |bytes\n'
  const zero = '0'.repeat(32)
  const facts = {
    interfaces: `${head}    lo:       0 0\n`,
    routes: 'Iface\tDestination\tGateway\n',
    routes6: `${zero} 00 ${zero} 00 ${zero} ffffffff 00000001 00000000 00200200       lo\n`,
    hasTailscale: false,
    localPort: { code: 0, error: '' },
    localName: { code: 0, error: '' },
    outsidePort: { code: 1, error: 'bash: connect: Network is unreachable' },
    outsideName: { code: 2, error: '' },
  }
  expect(findNetworkDoubt(facts)).toBeNull()
  for (const [change, reason] of [
    [{ interfaces: `${facts.interfaces}  eth0: 12 3\n` }, 'eth0'], [{ interfaces: '' }, 'interfaces'], [{ interfaces: `${head}?` }, 'illisible'],
    [{ routes: `${facts.routes}eth0\t00000000\t0101A8C0\n` }, 'IPv4'], [{ routes: '' }, 'IPv4'],
    [{ routes6: facts.routes6.replace('lo\n', 'eth0\n') }, 'IPv6'], [{ routes6: 'illisible' }, 'IPv6'],
    [{ hasTailscale: true }, 'Tailscale'],
    [{ outsidePort: { code: 0, error: '' } }, 'joignable'], [{ outsideName: { code: 0, error: '' } }, 'résolu'],
    // Commande absente ou bloquée : son échec ne prouve pas l'absence de réseau.
    [{ localPort: { code: null, error: 'ENOENT' } }, 'connexions'], [{ localPort: { code: 127, error: 'bash: not found' } }, 'connexions'],
    [{ outsidePort: { code: 124, error: '' } }, 'connexions'], [{ outsidePort: { code: 1, error: '' } }, 'connexions'],
    [{ localName: { code: 127, error: '' } }, 'noms'], [{ outsideName: { code: 124, error: '' } }, 'noms'],
  ] as const) {
    expect(findNetworkDoubt({ ...facts, ...change })).toContain(reason)
  }
})

test('les journaux gardés ne contiennent ni clé, ni lien secret', () => {
  const text = withoutSecrets('GET /auth/delete-account?token=abc&x=1 cookie: a.b=c Authorization: Bearer clef /reset-password/lien?y {"password":"mdp"} cle-du-test', ['cle-du-test'])
  for (const secret of ['abc', 'a.b=c', 'clef', 'lien', 'mdp', 'cle-du-test']) expect(text).not.toContain(secret)
  expect(text).toContain('GET /auth/delete-account?token=…&x=1')
})

describe('parcours du site', () => {
  let stack: Awaited<ReturnType<typeof startStack>>
  let browser: any
  const password = crypto.randomUUID()
  // Bun ne dit pas à afterAll si un test a échoué, ni s'il a dépassé son délai : on compte ceux qui vont au bout.
  const unfinished = new Set<string>()
  const journey = (runner: typeof test | typeof test.concurrent, name: string, run: () => unknown, timeout?: number) => runner(name, async () => {
    unfinished.add(name)
    await run()
    unfinished.delete(name)
  }, timeout)

  beforeAll(async () => {
    unfinished.add('préparation')
    ;[stack, browser] = await Promise.all([startStack(), openBrowser()])
    await warmUp(browser, ['/auth/signin', '/auth/settings', '/auth/orders', '/auth/orders/x', '/auth/profile', '/shop/coaching-notion', '/events/clarifier-base-notion-vrac-septembre-2026'].map(path => stack.siteUrl + path))
    unfinished.delete('préparation')
  }, 120_000)

  afterAll(async () => {
    if (stack && unfinished.size) console.error(`📁 Journaux gardés : ${stack.keepLogs([password])}\n   Échec : ${[...unfinished].join(' ; ')}`)
    await browser?.close()
    stack?.stop()
  })

  const api = (path: string, body?: unknown, headers: Record<string, string> = {}) => fetch(`${stack.siteUrl}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { origin: stack.siteUrl, ...(body ? { 'content-type': 'application/json' } : {}), ...headers },
    ...(body ? { body: typeof body === 'string' ? body : JSON.stringify(body) } : {}),
  })
  const signIn = (email: string) => api('/api/auth/sign-in/email', { email, password })
  const createAccount = async (name: string) => {
    const email = `${name.toLowerCase().replace(' ', '.')}@example.com`
    expect((await api('/api/auth/sign-up/email', { name, email, password })).status).toBe(200)
    const [ids] = await stack.db.query<[string[]]>('SELECT VALUE <string>record::id(id) FROM user WHERE email = $email', { email })
    return { email, uid: `user:${ids[0]}` }
  }
  const newPage = async () => {
    const page = await (await browser.createBrowserContext()).newPage()
    await page.setViewport({ width: 1280, height: 900 })
    // Deux pages travaillent en même temps : chacune se croit au premier plan.
    await (await page.createCDPSession()).send('Emulation.setFocusEmulationEnabled', { enabled: true })
    page.on('dialog', (dialog: any) => dialog.dismiss())
    return page
  }
  const fillSignIn = async (page: any, email: string) => {
    // Le formulaire n'accepte rien tant que l'animation d'ouverture et React n'ont pas fini.
    await page.waitForFunction(() => {
      const input = document.querySelector<HTMLInputElement>('input[name="email"]')
      input?.focus()
      return input && document.activeElement === input && !document.querySelector('astro-island[ssr][client="load"]')
    }, { timeout: 15_000 })
    await page.type('input[name="email"]', email)
    await page.type('input[name="password"]', password)
    expect(await page.$eval('input[name="email"]', (input: HTMLInputElement) => input.value)).toBe(email)
    await page.keyboard.press('Enter')
  }
  const mailTo = async (email: string, count = 1) => {
    for (let attempt = 0; attempt < 100; attempt++) {
      const mails = stack.mails.filter(mail => mail.to === email)
      if (mails.length >= count) return mails
      await Bun.sleep(100)
    }
    throw new Error(`Aucun mail pour ${email}`)
  }

  journey(test.concurrent, 'achat : une session de coaching à 100 €, avec connexion en chemin', async () => {
    await stack.db.query(`CREATE content:\`coaching-notion\` SET kind = 'offer', slug = 'coaching-notion', title = 'Coaching Notion', url = '/shop/coaching-notion',
      editorial_status = 'published', offer_price_cents = 10000, offer_currency = 'eur'`)
    const { email, uid } = await createAccount('Lou Acheteur')
    const page = await newPage()
    await onPage(page, async () => {
      await page.goto(`${stack.siteUrl}/shop/coaching-notion`, { waitUntil: 'domcontentloaded' })
      await clickText(page, 'Payer 1 session')
      await page.waitForFunction(() => location.pathname === '/auth/signin', { timeout: 15_000 })
      expect(stack.stripe.sessions).toHaveLength(0)
      await fillSignIn(page, email)
      await page.waitForFunction(() => location.pathname === '/shop/coaching-notion', { timeout: 15_000 })
      await clickText(page, 'Payer 1 session')
      await waitForText(page, 'Page de paiement locale')

      expect(stack.stripe.sessions).toHaveLength(1)
      const paid = stack.stripe.sessions[0]!
      expect(paid).toMatchObject({
        mode: 'payment', 'line_items[0][quantity]': '1', 'line_items[0][price_data][unit_amount]': '10000', 'line_items[0][price_data][currency]': 'eur',
        'line_items[0][price_data][product_data][name]': 'Coaching Notion · 1 session', 'metadata[productSlug]': 'coaching-notion',
    })
    expect(paid['metadata[buyerUserId]']!.replace(/^user:/, '')).toBe(uid.replace(/^user:/, ''))
    // Premier achat : Stripe demande l'adresse complète et la garde avec le client du compte.
    expect(paid).toMatchObject({ customer: 'cus_parcours_1', billing_address_collection: 'required', 'customer_update[address]': 'auto' })
    expect(stack.stripe.customers[0]).toMatchObject({ email })
    expect(paid.success_url).toStartWith(`${stack.siteUrl}/shop/success?`)

    // Stripe confirme : même paiement annoncé trois fois, dont une sous un autre numéro d'événement.
    stack.stripe.charges.pi_parcours = { amount_refunded: 0, refunded: false }
    const confirm = async (eventId: string, secret = LOCAL_WEBHOOK_SECRET) => {
      const metadata = Object.fromEntries(Object.entries(paid).flatMap(([key, value]) => {
        const name = key.match(/^metadata\[(.+)\]$/)?.[1]
        return name ? [[name, value]] : []
      }))
      const payload = JSON.stringify({
        id: eventId, object: 'event', type: 'checkout.session.completed', created: Math.floor(Date.now() / 1000),
        data: { object: { id: paid.id, object: 'checkout.session', amount_total: 10000, currency: 'eur', payment_intent: 'pi_parcours', customer_details: { email, name: 'Lou Acheteur', address: { line1: '12 rue des Exemples', line2: null, postal_code: '75000', city: 'Paris', country: 'FR' } }, metadata } },
      })
      const signature = await Stripe.webhooks.generateTestHeaderStringAsync({ payload, secret })
      return (await api('/stripe/webhook', payload, { 'stripe-signature': signature })).status
    }
    expect(await confirm('evt_0', 'whsec_autre')).toBe(400)
    expect((await stack.db.query<[unknown[]]>('SELECT VALUE id FROM order WHERE stripe_session_id = $id', { id: paid.id }))[0]).toHaveLength(0)
    expect(await Promise.all([confirm('evt_1'), confirm('evt_1')])).toEqual([200, 200])
    expect(await confirm('evt_2')).toBe(200)

    const [orders] = await stack.db.query<[unknown[]]>('SELECT VALUE [buyer_user_id, amount_cents, payment_status] FROM order WHERE stripe_session_id = $id', { id: paid.id })
    expect(orders).toEqual([[uid, 10000, 'paid']])
    expect((await mailTo(email))).toHaveLength(1)

    await page.goto(`${stack.siteUrl}/auth/orders`, { waitUntil: 'domcontentloaded' })
    await waitForText(page, 'Coaching Notion, 1 session')
    await waitForText(page, '100 €')
    expect(await page.$$eval('details.order', (rows: Element[]) => rows.length)).toBe(1)

    // Facture : les informations une seule fois, puis sa page, qui s'imprime sur une feuille A4.
    const orderRef = await page.evaluate(async () => (await (await fetch('/api/me/orders')).json()).data[0].ref)
    const customer = { name: 'Lou Acheteur', address: '12 rue des Exemples', postalCode: '75000', city: 'Paris' }
    await page.click('details.order > summary')
    await clickText(page, 'Ma facture')
    await waitForText(page, 'Ta facture est presque prête')
    // À la souris, comme un membre : elle se voit dans la fenêtre, et chaque clic atteint sa cible.
    const mouseClick = async (selector: string) => {
      const target = await page.waitForSelector(selector, { visible: true })
      await target.hover()
      const cursor = await target.evaluate((element: Element) => getComputedStyle(element).cursor)
      await target.click()
      return cursor
    }
    expect(await mouseClick('dialog[open] .soft-dialog__close')).toBe('pointer')
    await page.waitForFunction(() => !document.querySelector('dialog[open]'))
    await clickText(page, 'Ma facture')
    // L'adresse donnée à Stripe est déjà là : il reste à vérifier et à cliquer.
    for (const [name, value] of Object.entries(customer)) {
      expect(await mouseClick(`dialog[open] input[name="${name}"]`)).toBe('auto')
      expect(await page.$eval(`dialog[open] input[name="${name}"]`, (input: HTMLInputElement) => input.value)).toBe(value)
    }
    expect(await page.$$eval('.custom-cursor', (cursors: HTMLElement[]) => cursors.filter(cursor => cursor.offsetParent !== null || cursor.getClientRects().length).length)).toBe(0)
    await mouseClick('dialog[open] button[type="submit"]')
    const year = new Intl.DateTimeFormat('en', { timeZone: 'Europe/Paris', year: 'numeric' }).format()
    const printInvoice = async () => {
      await page.waitForFunction(() => [...document.querySelectorAll('button')].some(button => button.textContent === 'Enregistrer en PDF' && !button.disabled), { timeout: 15_000 })
      const pdf = Buffer.from(await page.pdf({ printBackground: true, preferCSSPageSize: true })).toString('latin1')
      return [...pdf.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map(([, width, height]) => [Math.round(Number(width)), Math.round(Number(height))])
    }
    const A4 = [595, 842]
    expect(await printInvoice()).toEqual([A4])
    expect(new URL(page.url()).pathname).toBe(`/auth/orders/${orderRef}`)
    expect(await page.title()).toBe(`Facture-WEB-${year}-0001`)
    await waitForText(page, 'Page 1/1')
    // À l'impression, il ne reste que la feuille.
    await page.emulateMediaType('print')
    expect(await page.evaluate(() => document.body.innerText.trim())).toStartWith('Jeremie Alcaraz')
    expect(await page.$$eval('header.app-header-shell, .invoice__bar', (elements: HTMLElement[]) => elements.map(element => element.offsetHeight))).toEqual([0, 0])
    await page.emulateMediaType()

    const invoicePath = `/api/me/orders/${orderRef}/invoice`
    const cookieOf = async (address: string) => (await signIn(address)).headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
    const cookie = await cookieOf(email)
    const ask = async (name: string) => (await (await api(invoicePath, { ...customer, name }, { cookie })).json()).data
    const invoice = await ask('Lou Acheteur')
    expect(invoice).toMatchObject({ number: `WEB-${year}-0001`, totalCents: 10000, customer: { ...customer, email }, lines: [{ label: 'Coaching Notion, 1 session' }] })
    expect(await Promise.all([ask('Autre'), ask('Encore')])).toEqual([invoice, invoice])
    const [invoices] = await stack.db.query<[any[]]>('SELECT VALUE data FROM invoice WHERE stripe_session_id = $id', { id: paid.id })
    expect(invoices).toEqual([invoice])

    const other = await createAccount('Max Curieux')
    const otherCookie = await cookieOf(other.email)
    expect((await api(invoicePath, undefined, { cookie: otherCookie })).status).toBe(404)
    expect((await api(invoicePath)).status).toBe(401)

    // Une longue liste : deux feuilles, chacune avec les titres des colonnes et son numéro.
    const lines = Array.from({ length: 12 }, (_, index) => ({ label: `Achat ${index + 1}`, detail: 'Une ligne de détail', quantity: 1, unitPriceCents: 1000 }))
    await stack.db.query(
      `CREATE order SET stripe_session_id = 'cs_live_longue', customer_email = $email, buyer_user_id = $uid, amount_cents = 12000, currency = 'eur', payment_status = 'paid', product_name = 'Longue liste';
       CREATE invoice SET number = 'WEB-2000-0002', stripe_session_id = 'cs_live_longue', data = $data;`,
      { email, uid, data: { ...invoice, number: 'WEB-2000-0002', lines, totalCents: 12000 } },
    )
    const longRef = await page.evaluate(async () => (await (await fetch('/api/me/orders')).json()).data.find((order: any) => order.productName === 'Longue liste').ref)
    await page.goto(`${stack.siteUrl}/auth/orders/${longRef}`, { waitUntil: 'domcontentloaded' })
    expect(await printInvoice()).toEqual([A4, A4])
    expect(await page.$$eval('.invoice-sheet', (sheets: HTMLElement[]) => sheets.map(sheet => [sheet.querySelectorAll('thead').length, sheet.innerText.match(/Page \d\/\d/)?.[0]]))).toEqual([[1, 'Page 1/2'], [1, 'Page 2/2']])
    expect(await page.$$eval('.invoice-sheet tbody tr', (rows: Element[]) => rows.length)).toBe(12)

    // Il déménage : « Mon compte » change l'adresse, Stripe suit, la facture déjà faite ne bouge pas.
    await page.goto(`${stack.siteUrl}/auth/settings`, { waitUntil: 'domcontentloaded' })
    await waitForText(page, '12 rue des Exemples, 75000 Paris')
    await page.evaluate(() => [...document.querySelectorAll('details.account-row > summary')].find(row => row.textContent?.includes('Adresse de facturation'))?.scrollIntoView({ block: 'start' }))
    await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('details.account-row > summary')].find(row => row.textContent?.includes('Adresse de facturation'))?.click())
    const street = await page.waitForSelector('.billing-form input[name="address"]', { visible: true })
    await street.click({ count: 3 })
    await page.keyboard.type('3 place Inventée')
    if (process.env.PARCOURS_SCREENSHOT) await page.screenshot({ path: process.env.PARCOURS_SCREENSHOT })
    await clickText(page, 'Enregistrer', '.billing-form')
    await waitForText(page, 'C’est enregistré')
    await waitForText(page, '3 place Inventée, 75000 Paris')
    for (let attempt = 0; attempt < 50 && !stack.stripe.customers[0]!['address[line1]']; attempt++) await Bun.sleep(100)
    expect(stack.stripe.customers[0]).toMatchObject({ 'address[line1]': '3 place Inventée', 'address[city]': 'Paris' })
    expect((await (await api(invoicePath, undefined, { cookie })).json()).data).toEqual(invoice)
    expect((await (await api('/api/me/billing-address', undefined, { cookie: otherCookie })).json()).data).toBeNull()

    // Deuxième achat : même client Stripe, plus d'adresse à donner.
    await page.goto(`${stack.siteUrl}/shop/coaching-notion`, { waitUntil: 'domcontentloaded' })
    await clickText(page, 'Payer 1 session')
    await waitForText(page, 'Page de paiement locale')
    expect(stack.stripe.sessions[1]).toMatchObject({ customer: 'cus_parcours_1', billing_address_collection: 'auto', 'saved_payment_method_options[payment_method_save]': 'enabled' })
    expect(stack.stripe.customers).toHaveLength(1)
    })
  }, 90_000)

  journey(test.concurrent, 'suppression : du bouton au dernier clic, puis tout est contrôlé', async () => {
    const alice = await createAccount('Alice Martin')
    const bob = await createAccount('Bob Durand')
    await stack.db.query(
      `CREATE content:futur SET kind = 'event', slug = 'futur', title = 'x', url = '/x', event_start_at = time::now() + 1d;
       CREATE content:passe SET kind = 'event', slug = 'passe', title = 'x', url = '/x', event_start_at = time::now() - 1d, event_end_at = time::now() - 1h;
       CREATE comment:alice SET target_type = 'blog', target_ref = 'blog/parcours', author_id = $alice, content = 'Merci ! Alice Martin', status = 'approved';
       CREATE comment:bob SET target_type = 'blog', target_ref = 'blog/parcours', parent_id = 'comment:alice', author_id = $bob, content = 'Avec plaisir', status = 'approved';
       CREATE order SET stripe_session_id = 'cs_live_alice', customer_email = $email, buyer_user_id = $alice, amount_cents = 2500, currency = 'eur', payment_status = 'paid';
       CREATE invoice SET number = 'WEB-2000-0001', stripe_session_id = 'cs_live_alice', data = {};
       FOR $user IN [$alice, $bob] {
         CREATE coin_wallet SET user_id = $user, balance = 10;
         CREATE testimonial SET userId = $user, quote = 'x', author = 'x', rating = 5, photo = '/x.png';
         CREATE event_registration SET user_id = $user, event_slug = 'futur';
         CREATE event_registration SET user_id = $user, event_slug = 'passe';
         CREATE user_event_log SET user_id = $user, entity_type = 'event', entity_id = 'x', action = 'registered', metadata = {};
       };`,
      { alice: alice.uid, bob: bob.uid, email: alice.email },
    )
    // Ce qui reste au nom de ce compte, table par table.
    const traces = async (uid: string) => {
      const bare = uid.replace(/^user:/, '')
      const [result] = await stack.db.query<[Record<string, number>]>(
        `RETURN {
           user: count(SELECT id FROM user WHERE <string>record::id(id) = $bare),
           account: count(SELECT id FROM account WHERE string::contains(userId, $bare)),
           session: count(SELECT id FROM session WHERE string::contains(<string>userId, $bare)),
           wallets: count(SELECT id FROM coin_wallet WHERE user_id = $uid) + count(SELECT id FROM ticket_wallet WHERE user_id = $uid),
           testimonial: count(SELECT id FROM testimonial WHERE userId = $uid),
           comment: count(SELECT id FROM comment WHERE author_id = $uid),
           futur: count(SELECT id FROM event_registration WHERE user_id = $uid AND event_slug = 'futur' AND status = 'confirmed'),
           passe: count(SELECT id FROM event_registration WHERE user_id = $uid AND event_slug = 'passe' AND status = 'confirmed'),
           order: count(SELECT id FROM order WHERE buyer_user_id = $uid),
           invoice: count(SELECT id FROM invoice WHERE stripe_session_id IN (SELECT VALUE stripe_session_id FROM order WHERE buyer_user_id = $uid)),
           log: count(SELECT id FROM user_event_log WHERE user_id = $uid),
         }`, { uid, bare },
      )
      return result
    }

    const page = await newPage()
    const openSettings = async () => {
      await page.goto(`${stack.siteUrl}/auth/settings`, { waitUntil: 'domcontentloaded' })
      await clickText(page, 'Supprimer mon compte', 'details.account-row')
    }
    const askForLink = async (count: number) => {
      await openSettings()
      await page.waitForFunction(() => document.querySelector('details.account-row[open] button'), { timeout: 15_000 })
      await clickText(page, 'Supprimer mon compte', 'details.account-row[open] .account-row__content')
      await page.waitForSelector('[role="dialog"] input[type="password"]', { timeout: 15_000 })
      await page.type('[role="dialog"] input[type="password"]', password)
      await page.keyboard.press('Enter')
      const mails = await mailTo(alice.email, count)
      const link = mails[count - 1]!.body.match(/http:\/\/127\.0\.0\.1:\d+\/auth\/delete-account\?token=[\w-]+/)?.[0]
      expect(link).toBeDefined()
      return link!
    }
    const confirm = async (link: string) => {
      await page.goto(link, { waitUntil: 'domcontentloaded' })
      await waitForText(page, 'ton adresse de facturation, ta carte enregistrée pour payer')
      await waitForText(page, 'Je garde tes commandes et tes factures pour la comptabilité')
      await clickText(page, 'Supprimer mon compte pour toujours')
    }

    await onPage(page, async () => {
      await page.goto(`${stack.siteUrl}/auth/signin`, { waitUntil: 'domcontentloaded' })
      await fillSignIn(page, alice.email)
      await page.waitForFunction(() => location.pathname !== '/auth/signin', { timeout: 15_000 })
      const before = await traces(alice.uid)
      const bobBefore = await traces(bob.uid)

      // Lien trop vieux : refusé, rien n'est effacé.
      const oldLink = await askForLink(1)
      await stack.db.query('UPDATE verification SET expiresAt = time::now() - 1m WHERE string::contains(identifier, $linkToken)', { linkToken: new URL(oldLink).searchParams.get('token') })
      await confirm(oldLink)
      await waitForText(page, 'Ce lien ne marche plus')
      expect(await traces(alice.uid)).toEqual(before)

      // Bon lien : rien avant le dernier clic, puis tout d'un coup.
      const link = await askForLink(2)
      expect(await traces(alice.uid)).toEqual(before)
      await confirm(link)
      await waitForText(page, 'Ton compte est supprimé')
      expect(await traces(alice.uid)).toEqual({ user: 0, account: 0, session: 0, wallets: 0, testimonial: 0, comment: 0, futur: 0, passe: 1, order: 1, invoice: 1, log: 1 })
      expect(await traces(bob.uid)).toEqual(bobBefore)

      const { data: comments } = await (await api('/api/comments?targetType=blog&targetRef=blog/parcours')).json() as { data: any[] }
      expect(comments).toHaveLength(1)
      expect(comments[0]).toMatchObject({ authorName: 'Ancien membre', authorAvatar: null, content: 'Merci ! Ancien membre' })
      expect(comments[0].replies).toMatchObject([{ authorName: 'Bob Durand', content: 'Avec plaisir' }])
      expect(JSON.stringify(comments)).not.toContain(alice.uid.replace(/^user:/, ''))

      // Connexion impossible et lien déjà utilisé refusé, même depuis un autre compte.
      expect((await signIn(alice.email)).status).toBe(401)
      const bobSession = await signIn(bob.email)
      expect(bobSession.status).toBe(200)
      const cookie = bobSession.headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
      const reused = await api(`/api/auth/delete-user/callback?token=${new URL(link).searchParams.get('token')}`, undefined, { cookie })
      expect(reused.status).toBeGreaterThanOrEqual(400)
      expect((await traces(bob.uid)).user).toBe(1)
      expect(stack.mails.filter(mail => mail.to === alice.email)).toHaveLength(2)
    })
  }, 90_000)

  journey(test.concurrent, 'désinscription : le Ticket Violet est rendu une fois, jamais le Rose', async () => {
    // Aucun atelier à venir n'est publié : la page d'un ancien atelier s'ouvre quelques jours avant sa date.
    const slug = 'clarifier-base-notion-vrac-septembre-2026'
    const { email, uid } = await createAccount('Nora Violette')
    await stack.db.query(
      `CREATE type::record('content', $slug) SET kind = 'event', slug = $slug, title = 'Atelier', url = '/x', editorial_status = 'published', event_start_at = time::now() + 3d;
       UPDATE ticket_wallet SET free_balance = 1, paid_balance = 1 WHERE user_id = $uid;`,
      { slug, uid },
    )
    const state = async () => (await stack.db.query<[unknown[]]>(
      `RETURN [
         (SELECT VALUE status FROM event_registration WHERE user_id = $uid AND event_slug = $slug)[0] ?? 'aucune',
         (SELECT VALUE free_balance FROM ticket_wallet WHERE user_id = $uid)[0],
         (SELECT VALUE paid_balance FROM ticket_wallet WHERE user_id = $uid)[0],
       ]`, { uid, slug },
    ))[0]
    const cookie = (await signIn(email)).headers.getSetCookie().map(value => value.split(';')[0]).join('; ')
    const request = (method: string) => fetch(`${stack.siteUrl}/api/events/${slug}/join`, { method, headers: { origin: stack.siteUrl, cookie } })

    const page = await newPage()
    await page.evaluateOnNewDocument((start: number) => {
      const shift = start - Date.now()
      const RealDate = Date
      // @ts-expect-error horloge de la page seulement
      window.Date = class extends RealDate {
        constructor(...args: []) { super(...(args.length ? args : [RealDate.now() + shift] as unknown as [])) }
        static now() { return RealDate.now() + shift }
      }
    }, new Date('2026-09-01T10:00:00+02:00').getTime())
    const leave = async (notice: string) => {
      await page.goto(`${stack.siteUrl}/events/${slug}`, { waitUntil: 'domcontentloaded' })
      await clickText(page, 'Me désinscrire')
      await waitForText(page, notice)
    }

    await onPage(page, async () => {
      await page.goto(`${stack.siteUrl}/auth/signin`, { waitUntil: 'domcontentloaded' })
      await fillSignIn(page, email)
      await page.waitForFunction(() => location.pathname !== '/auth/signin', { timeout: 15_000 })

      // Rose : annoncé, puis gardé. Fermer la fenêtre ne change rien.
      expect((await request('POST')).status).toBe(201)
      await leave('Ton Ticket Rose ne te sera pas rendu.')
      await clickText(page, 'Garder ma place', '[role="dialog"]')
      expect(await state()).toEqual(['confirmed', 0, 1])
      await leave('Ton Ticket Rose ne te sera pas rendu.')
      await clickText(page, 'Me désinscrire', '[role="dialog"]')
      await page.waitForFunction(() => !document.body.innerText.includes('Me désinscrire'), { timeout: 15_000 })
      expect(await state()).toEqual(['cancelled', 0, 1])

      // Violet : la règle est annoncée dès l'inscription, puis le ticket est rendu.
      await page.goto(`${stack.siteUrl}/events/${slug}`, { waitUntil: 'networkidle0' })
      await clickText(page, 'Réserver ma place')
      await waitForText(page, 'Ticket Violet rendu si tu te désinscris au moins 24 h avant.')
      expect(await state()).toEqual(['confirmed', 0, 0])
      await leave('Ton Ticket Violet te sera rendu.')
      await clickText(page, 'Me désinscrire', '[role="dialog"]')
      await page.waitForFunction(() => !document.body.innerText.includes('Me désinscrire'), { timeout: 15_000 })
      expect(await state()).toEqual(['cancelled', 0, 1])
    })

    // Plusieurs demandes en même temps : un seul ticket.
    expect((await request('POST')).status).toBe(201)
    await Promise.all(Array.from({ length: 5 }, () => request('DELETE')))
    expect(await state()).toEqual(['cancelled', 0, 1])
    await request('DELETE')
    expect(await state()).toEqual(['cancelled', 0, 1])

    // Moins de 24 h avant, puis atelier commencé : annoncé, et le Violet n'est plus rendu.
    expect((await request('POST')).status).toBe(201)
    await stack.db.query(`UPDATE type::record('content', $slug) SET event_start_at = time::now() + 23h`, { slug })
    await onPage(page, () => leave('L’événement commence dans moins de 24 h : ton Ticket Violet ne te sera pas rendu.'))
    await stack.db.query(`UPDATE type::record('content', $slug) SET event_start_at = time::now() - 1m`, { slug })
    await onPage(page, () => leave('L’événement a déjà commencé : ton Ticket Violet ne te sera pas rendu.'))
    expect((await (await request('DELETE')).json()).data).toEqual({ ticketRefunded: false })
    expect(await state()).toEqual(['cancelled', 0, 0])
  }, 90_000)

  journey(test.concurrent, 'profil public : ce que je tape reste, même si le site répond lentement', async () => {
    const { email, uid } = await createAccount('Zoe Lenoir')
    const page = await newPage()
    // Chaque enregistrement répond en retard, ou échoue : `saves` garde ce qui est parti, dans l'ordre.
    await page.evaluateOnNewDocument(() => {
      const state = Object.assign(window, { saves: [] as string[], running: 0, overlaps: 0, saveDelay: 0, saveFails: false, loadFails: localStorage.getItem('loadFails') === '1' })
      const realFetch = window.fetch.bind(window) as typeof fetch
      window.fetch = Object.assign(async (input: string | URL | Request, init?: RequestInit) => {
        if (!String(input).endsWith('/api/me/public-profile')) return realFetch(input, init)
        if (init?.method !== 'PUT') return state.loadFails ? new Response(null, { status: 503 }) : realFetch(input, init)
        state.saves.push(String(init.body))
        if (state.running++) state.overlaps++
        const { saveDelay, saveFails } = state
        const response = saveFails ? new Response(null, { status: 503 }) : await realFetch(input, init)
        await new Promise(done => setTimeout(done, saveDelay))
        state.running--
        return response
      }, realFetch)
    })
    const set = (values: Record<string, unknown>) => page.evaluate((next: object) => { Object.assign(window, next) }, values)
    const focus = async (label: string) => {
      const handle = await page.waitForFunction((text: string) => [...document.querySelectorAll('.profile-form label')]
        .find(element => element.textContent?.trim().startsWith(text))?.querySelector('input:not(:disabled), textarea:not(:disabled), select:not(:disabled)') ?? null, { timeout: 15_000 }, label)
      await handle.click({ count: 3 })
    }
    const type = async (label: string, text: string, delay = 60) => {
      await focus(label)
      await page.keyboard.type(text, { delay })
    }
    const value = (label: string) => page.evaluate((text: string) => [...document.querySelectorAll('.profile-form label')]
      .find(element => element.textContent?.trim().startsWith(text))?.querySelector<HTMLInputElement>('input, textarea')?.value ?? null, label)
    const rows = () => page.$$eval('.profile-link', (elements: Element[]) => elements.length)
    const stored = async () => {
      const [found] = await stack.db.query<[any[]]>('SELECT * FROM public_profile WHERE user_id = $uid', { uid })
      return found[0]
    }
    const links = async () => (await stored())?.social_links.map((link: any) => [link.label, link.url])
    const eventually = async (check: () => Promise<void>) => {
      for (let attempt = 0; ; attempt++) {
        try { return await check() } catch (error) { if (attempt >= 60) throw error }
        await Bun.sleep(200)
      }
    }

    await onPage(page, async () => {
      await page.goto(`${stack.siteUrl}/auth/signin`, { waitUntil: 'domcontentloaded' })
      await fillSignIn(page, email)
      await page.waitForFunction(() => location.pathname !== '/auth/signin', { timeout: 15_000 })
      await page.goto(`${stack.siteUrl}/auth/profile`, { waitUntil: 'domcontentloaded' })
      await focus('Ton nom')

      // Une ligne vide attend, même après un enregistrement.
      await clickText(page, 'Ajouter un lien')
      await Bun.sleep(2_500)
      expect(await rows()).toBe(1)
      expect(await stored()).toBeUndefined()

      // Titre, attente, puis adresse lente pendant que les réponses tardent : rien ne bouge.
      await set({ saveDelay: 1_000 })
      await page.select('.profile-link select', 'other')
      await type('Nom du lien', 'Mon journal ')
      await Bun.sleep(1_500)
      expect(await value('Nom du lien')).toBe('Mon journal ')
      await type('Adresse', 'exemple.fr/mon', 200)
      await Bun.sleep(2_300)
      expect(await value('Adresse')).toBe('exemple.fr/mon')
      await page.keyboard.type('-journal', { delay: 200 })
      await page.keyboard.press('Tab')
      expect([await rows(), await value('Adresse')]).toEqual([1, 'https://exemple.fr/mon-journal'])
      await eventually(async () => expect(await links()).toEqual([['Mon journal', 'https://exemple.fr/mon-journal']]))

      // Les autres champs, avec une espace à la fin et une pause plus longue que l'enregistrement.
      for (const [label, start, end] of [
        ['Ce que tu fais', 'Je dessine ', 'des cartes'], ['Quelques mots', 'Bonjour ! ', 'Bienvenue ici.'], ['Ton nom', 'Zoe ', 'Lenoir'], [new URL(stack.siteUrl).host, 'zoe-', 'dessine'],
      ] as const) {
        await type(label, start)
        await Bun.sleep(2_300)
        expect(await value(label)).toBe(start)
        await page.keyboard.type(end, { delay: 60 })
        expect(await value(label)).toBe(start + end)
      }
      // Deux changements rapides pendant un enregistrement : le dernier gagne.
      const clickSwitch = async (index: number) => (await page.$$('.profile-switch input'))[index].click()
      await clickSwitch(0)
      await clickSwitch(1)
      await clickSwitch(1)
      await clickSwitch(1)
      await eventually(async () => expect(await stored()).toMatchObject({
        headline: 'Je dessine des cartes', bio: 'Bonjour ! Bienvenue ici.', display_name: 'Zoe Lenoir', profile_name: 'zoe-dessine', visibility: { show_badges: true, show_public_events: true },
      }))
      expect(await page.evaluate('overlaps')).toBe(0)

      // Une adresse impossible s'explique, reste à l'écran et n'abîme pas ce qui est déjà enregistré.
      await set({ saveDelay: 0 })
      await clickText(page, 'Ajouter un lien')
      const second = (await page.$$('.profile-link input[type="url"]'))[1]
      for (const [typed, message] of [['pas une adresse', 'Cette adresse est incomplète'], ['javascript:alert(1)', 'commence par https://']] as const) {
        await second.click({ count: 3 })
        await page.keyboard.type(typed)
        await type('Ce que tu fais', `Avec ${typed.length} lettres`)
        await waitForText(page, message)
        await eventually(async () => expect((await stored()).headline).toBe(`Avec ${typed.length} lettres`))
        expect(await second.evaluate((input: HTMLInputElement) => input.value)).toBe(typed)
        expect(await links()).toEqual([['Mon journal', 'https://exemple.fr/mon-journal']])
      }
      await second.click({ count: 3 })
      await page.keyboard.type('http://exemple.org/')
      await page.keyboard.press('Tab')
      const both = [['Mon journal', 'https://exemple.fr/mon-journal'], ['Site', 'http://exemple.org/']]
      await eventually(async () => expect(await links()).toEqual(both))
      expect(await page.$$('.profile-form [role="alert"]')).toHaveLength(0)

      // Le serveur refuse : c'est dit, et le texte attend.
      await set({ saveFails: true })
      await type('Quelques mots', 'Texte à garder')
      await waitForText(page, 'Ce que tu as écrit reste ici.')
      expect(await value('Quelques mots')).toBe('Texte à garder')
      await set({ saveFails: false })
      await clickText(page, 'Réessayer')
      await eventually(async () => expect((await stored()).bio).toBe('Texte à garder'))

      // La page ne se charge pas : on ne peut pas remplacer ce qui est enregistré par des champs vides.
      await page.evaluate(() => localStorage.setItem('loadFails', '1'))
      await page.reload({ waitUntil: 'domcontentloaded' })
      await waitForText(page, 'Ta page ne se charge pas')
      expect(await page.$$('.profile-form :is(input:not([type="file"]), textarea):not(:disabled)')).toHaveLength(0)
      await set({ loadFails: false })
      await clickText(page, 'Réessayer')
      await focus('Quelques mots')
      expect([await value('Quelques mots'), await rows()]).toEqual(['Texte à garder', 2])

      // En ligne, la page publique montre les deux liens.
      await clickText(page, 'Mettre ma page en ligne')
      await waitForText(page, 'Voir ma page')
      await page.goto(`${stack.siteUrl}/u/zoe-dessine`, { waitUntil: 'domcontentloaded' })
      expect(await page.$$eval('nav[aria-label="Liens de Zoe Lenoir"] a', (items: HTMLAnchorElement[]) => items.map(item => [item.textContent!.trim(), item.href]))).toEqual(both)
    })
  }, 120_000)

  journey(test.concurrent, 'pages du compte : React reprend le HTML du serveur, même si le compte est connu avant', async () => {
    const { email } = await createAccount('Ines Rapide')
    const start = await newPage()
    await start.goto(`${stack.siteUrl}/confidentialite`, { waitUntil: 'domcontentloaded' })
    expect(await start.evaluate(async (body: string) => (await fetch('/api/auth/sign-in/email', { method: 'POST', headers: { 'content-type': 'application/json' }, body })).status, JSON.stringify({ email, password }))).toBe(200)

    for (const path of ['/auth/settings', '/auth/orders', '/auth/orders/x', '/auth/profile']) {
      const page = await start.browserContext().newPage()
      const problems: string[] = []
      const note = (text: string) => { if (/hydrat|did not match|didn't match|Minified React error/i.test(text)) problems.push(text.slice(0, 200)) }
      page.on('pageerror', (error: Error) => note(error.message))
      page.on('console', (message: any) => { if (message.type() === 'error') note(message.text()) })

      // Les parties de la page arrivent après la réponse sur le compte, que le menu a déjà demandée.
      const html = await fetch(`${stack.siteUrl}${path}`).then(response => response.text())
      const islands = [...html.matchAll(/component-url="([^"]+)"[^>]*client="load"/g)].map(([, url]) => url)
      expect(islands.length).toBeGreaterThan(1)
      let sessionIsKnown = () => {}
      const session = new Promise<void>(done => { sessionIsKnown = done })
      page.on('response', (response: any) => { if (response.url().includes('/api/auth/get-session')) setTimeout(sessionIsKnown, 300) })
      await page.setRequestInterception(true)
      page.on('request', async (request: any) => {
        const { pathname, search } = new URL(request.url())
        if (islands.includes(pathname) || islands.includes(pathname + search)) await session
        await request.continue().catch(() => undefined)
      })

      await onPage(page, async () => {
        await page.goto(`${stack.siteUrl}${path}`, { waitUntil: 'domcontentloaded' })
        await page.waitForFunction(() => !document.querySelector('astro-island[ssr][client="load"]'), { timeout: 15_000 })
        if (path === '/auth/settings') {
          await waitForText(page, 'Bonjour Ines')
          await page.waitForSelector('.account-avatar img[alt="Ta photo"]', { timeout: 15_000 })
        }
        await Bun.sleep(300)
        expect([path, problems]).toEqual([path, []])
      })
      await page.close()
    }
  }, 90_000)

  journey(test.concurrent, 'avis : un compte sans nom en choisit un, et son mail ne sort jamais', async () => {
    const { email, uid } = await createAccount('Nora Discrete')
    await stack.db.query(`UPDATE type::record('user', $id) SET name = ''`, { id: uid.replace(/^user:/, '') })
    const page = await newPage()
    const asked: string[] = []
    page.on('request', (request: any) => asked.push(decodeURIComponent(request.url())))
    const canContinue = () => page.evaluate(() => [...document.querySelectorAll('button')].some(button => button.innerText.trim() === 'Continuer' && !button.disabled))
    await onPage(page, async () => {
      await page.goto(`${stack.siteUrl}/testimonial`, { waitUntil: 'domcontentloaded' })
      await page.waitForFunction(() => location.pathname === '/auth/signin', { timeout: 15_000 })
      await fillSignIn(page, email)
      await waitForText(page, 'Il apparaîtra à côté de ton avis')
      expect(await canContinue()).toBe(false)
      await page.type('input[autocomplete="nickname"]', '  ')
      expect(await canContinue()).toBe(false)
      await page.type('input[autocomplete="nickname"]', 'Nora')
      await clickText(page, 'Continuer')
      await clickText(page, 'J’écris')
      await page.waitForSelector('.review textarea', { timeout: 15_000 })
      expect((await stack.db.query<[string[]]>(`SELECT VALUE name FROM user WHERE email = $email`, { email }))[0]).toEqual(['Nora'])
      await page.type('.review textarea', 'Un atelier très doux.')
      await page.click('.review-stars button[aria-label="5 sur 5"]')
      await clickText(page, 'Continuer')
      await clickText(page, 'Envoyer mon avis')
      await waitForText(page, 'Merci pour tes mots !')
      const [reviews] = await stack.db.query<[{ author: string; avatar?: string }[]]>('SELECT * FROM testimonial WHERE userId = $uid', { uid })
      expect(reviews.map(review => review.author)).toEqual(['Nora'])
      expect(JSON.stringify(reviews)).not.toContain(encodeURIComponent(email))
      expect(asked.filter(url => url.includes('dicebear') && url.includes('@'))).toEqual([])
    })
  }, 90_000)

  journey(test.concurrent, 'membre inexistant : sa page dit « cache-cache », avec le code 404', async () => {
    const response = await api('/u/profil-inexistant')
    const html = await response.text()
    expect([response.status, html.includes('Cette page joue à cache-cache'), html.includes('s’est envolée')]).toEqual([404, true, false])
  })

  journey(test.concurrent, 'recherche : les liens en haut du blog et en pied de page ouvrent la fenêtre, sur ordinateur et téléphone', async () => {
    const page = await newPage()
    await onPage(page, async () => {
      for (const width of [1280, 375]) {
        await page.setViewport({ width, height: 800 })
        for (const scope of ['main', 'footer']) {
          await page.goto(`${stack.siteUrl}/blog`, { waitUntil: 'domcontentloaded' })
          await clickText(page, 'Rechercher', scope)
          await page.waitForSelector('dialog.search-dialog[open] .search-field input', { timeout: 15_000 })
          expect(new URL(page.url()).pathname).toBe('/blog')
        }
      }
    })
  }, 60_000)

  journey(test, 'le site n’a rien demandé d’autre à Stripe', () => {
    expect(stack.stripe.unexpected).toEqual([])
  })
})
