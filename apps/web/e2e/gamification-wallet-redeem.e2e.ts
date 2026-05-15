import { execSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { join, resolve } from 'node:path'
import { tmpdir } from 'node:os'

import {
  closeClient,
  createClient,
  makeSurrealCoinWalletRepository,
  makeSurrealTicketWalletRepository,
} from '@jeremie/db'
import {
  GAMIFICATION_REWARD_RULES,
  GAMIFICATION_TICKET_REDEMPTION_RULE,
} from '@jeremie/domain'

const require = createRequire(import.meta.url)

function loadPuppeteerCore() {
  const home = process.env.HOME ?? ''
  const candidates = [
    process.env.PUPPETEER_CORE_PATH,
    resolve(home, 'c/skills/browser-tools/node_modules/puppeteer-core'),
    resolve(home, 'c/agents/skills/browser-tools/node_modules/puppeteer-core'),
  ].filter(Boolean) as string[]

  for (const candidate of candidates) {
    try {
      return require(candidate)
    } catch {
      // Try the next known browser-tools install location.
    }
  }

  throw new Error(`Unable to load puppeteer-core. Tried: ${candidates.join(', ')}`)
}

const puppeteer = loadPuppeteerCore()

const SITE_URL = process.env.E2E_SITE_URL ?? 'https://jeremie.test'
const CHROME_EXECUTABLE_PATH = process.env.CHROME_EXECUTABLE_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const CORE_URL = process.env.CORE_INTERNAL_BASE_URL ?? 'http://127.0.0.1:3000'
const RUN_ID = Date.now()
const EMAIL = `e2e-gamification-${RUN_ID}@jeremie.test`
const PASSWORD = `e2e-gamification-${RUN_ID}-password`
const NAME = 'E2E Gamification Wallet'

type CookiePair = {
  name: string
  value: string
}

type WalletDto = {
  freeBalance: number
  paidBalance: number
  coinBalance: number
  canRedeemTicket: boolean
  coinsPerTicket: number
  nextTicketCoinsRemaining: number
}

type AuthStatus = {
  authenticated: boolean
  user?: {
    id?: string
    email?: string
    role?: string
  } | null
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function parseSetCookie(raw: string): CookiePair {
  const setCookieLine = raw.split('\n').find(line => line.toLowerCase().startsWith('set-cookie:'))
  if (!setCookieLine) {
    throw new Error(`No Set-Cookie in auth response. Response prefix:\n${raw.slice(0, 500)}`)
  }

  const cookieContent = setCookieLine
    .substring(setCookieLine.indexOf(':') + 1)
    .trim()
    .split(';')[0]

  const eqIndex = cookieContent.indexOf('=')
  assert(eqIndex > 0, `Invalid Set-Cookie header: ${setCookieLine}`)

  return {
    name: cookieContent.substring(0, eqIndex),
    value: decodeURIComponent(cookieContent.substring(eqIndex + 1)),
  }
}

function createTestUserSession(): CookiePair {
  const payload = JSON.stringify({
    email: EMAIL,
    password: PASSWORD,
    name: NAME,
  })

  const raw = execSync(
    `curl -s -i --max-time 15 -X POST "${CORE_URL}/api/auth/sign-up/email" ` +
      `-H "Content-Type: application/json" ` +
      `--data-binary '${payload}'`,
    { encoding: 'utf8' }
  )

  return parseSetCookie(raw)
}

function canonicalUserId(userId: string): string {
  return userId.startsWith('user:') ? userId : `user:${userId}`
}

async function fetchWalletFromPage(page: any): Promise<WalletDto> {
  return await page.evaluate(async () => {
    const response = await fetch('/api/me/wallet', { credentials: 'include' })
    const payload = await response.json()
    if (!response.ok || !payload?.success) {
      throw new Error(payload?.error ?? `wallet fetch failed with ${response.status}`)
    }
    return payload.data
  })
}

async function waitForWallet(page: any, predicate: (wallet: WalletDto) => boolean, message: string): Promise<WalletDto> {
  const startedAt = Date.now()
  let lastWallet: WalletDto | null = null
  while (Date.now() - startedAt < 10_000) {
    lastWallet = await fetchWalletFromPage(page)
    if (predicate(lastWallet)) return lastWallet
    await new Promise(resolve => setTimeout(resolve, 250))
  }

  throw new Error(`${message}. Last wallet: ${JSON.stringify(lastWallet)}`)
}

function rawUserIdFromRecordId(value: unknown): string | null {
  if (!value) return null
  if (typeof value === 'string') return value.replace(/^user:/, '')
  if (typeof value === 'object' && 'id' in value) return String((value as { id: unknown }).id)
  return null
}

async function cleanupUser(db: Awaited<ReturnType<typeof createClient>>, userId?: string) {
  const rawUserIds = new Set<string>()
  if (userId) rawUserIds.add(userId.replace(/^user:/, ''))

  const existingUsers = await db.query<[Array<{ id: unknown }>]>(`SELECT id FROM user WHERE email = $email`, { email: EMAIL })
  for (const row of existingUsers?.[0] ?? []) {
    const rawUserId = rawUserIdFromRecordId(row.id)
    if (rawUserId) rawUserIds.add(rawUserId)
  }

  for (const rawUserId of rawUserIds) {
    const walletUserId = canonicalUserId(rawUserId)
    await db.query(`DELETE coin_wallet WHERE user_id = $userId`, { userId: walletUserId })
    await db.query(`DELETE ticket_wallet WHERE user_id = $userId`, { userId: walletUserId })
    await db.query(`DELETE love_coin_ledger WHERE user_id = $userId`, { userId: walletUserId })
    await db.query(`DELETE user_event_log WHERE user_id = $userId`, { userId: walletUserId })
    await db.query(`DELETE session WHERE userId = $rawUserId`, { rawUserId })
    await db.query(`DELETE account WHERE userId = $rawUserId`, { rawUserId })
  }

  await db.query(`DELETE user WHERE email = $email`, { email: EMAIL })
}

async function openBrowser() {
  if (process.env.E2E_CONNECT_CDP === '1') {
    console.log('[e2e] Connecting to existing Chrome CDP on :9222')
    return await puppeteer.connect({
      browserURL: 'http://localhost:9222',
      defaultViewport: { width: 1280, height: 900 },
    })
  }

  console.log('[e2e] Launching isolated Chrome for smoke test')
  return await puppeteer.launch({
    executablePath: CHROME_EXECUTABLE_PATH,
    headless: process.env.E2E_HEADLESS === 'false' ? false : 'new',
    userDataDir: join(tmpdir(), `j12z-gamification-e2e-${RUN_ID}`),
    defaultViewport: { width: 1280, height: 900 },
    args: [
      '--no-first-run',
      '--no-default-browser-check',
      '--ignore-certificate-errors',
      '--host-resolver-rules=MAP jeremie.test 127.0.0.1',
    ],
  })
}

async function main() {
  const db = await createClient()
  const coinWalletRepository = makeSurrealCoinWalletRepository(db)
  const ticketWalletRepository = makeSurrealTicketWalletRepository(db)
  let browser: any = null
  let page: any = null
  let authUserId: string | undefined

  try {
    console.log(`[e2e] Creating test user through ${CORE_URL}`)
    const cookie = createTestUserSession()

    browser = await openBrowser()
    page = await browser.newPage()

    page.on('dialog', async (dialog: any) => {
      await dialog.accept()
    })
    page.on('console', (message: any) => {
      const type = message.type?.() ?? 'log'
      if (['error', 'warning'].includes(type)) console.log(`[browser:${type}] ${message.text()}`)
    })
    page.on('pageerror', (error: Error) => {
      console.log(`[browser:pageerror] ${error.message}`)
    })

    await page.goto(SITE_URL, { waitUntil: 'domcontentloaded', timeout: 15_000 })
    await page.deleteCookie(...await page.cookies(SITE_URL))
    await page.setCookie({
      name: cookie.name,
      value: cookie.value,
      domain: new URL(SITE_URL).hostname,
      path: '/',
      httpOnly: true,
      secure: true,
      sameSite: 'Lax',
    })
    await page.reload({ waitUntil: 'networkidle0', timeout: 20_000 })

    const authStatus = await page.evaluate(async (): Promise<AuthStatus> => {
      const response = await fetch('/api/test/auth-status', { credentials: 'include' })
      return await response.json()
    })
    assert(authStatus.authenticated, `expected authenticated browser session, got ${JSON.stringify(authStatus)}`)
    assert(authStatus.user?.id, `expected auth user id, got ${JSON.stringify(authStatus)}`)
    assert(authStatus.user.email === EMAIL, `expected auth email ${EMAIL}, got ${authStatus.user.email}`)
    authUserId = authStatus.user.id

    const userId = canonicalUserId(authStatus.user.id)
    console.log(`[e2e] Preparing wallet for ${EMAIL}`)
    await coinWalletRepository.getOrCreate(userId)
    await ticketWalletRepository.getOrCreate(userId)
    await coinWalletRepository.credit({
      userId,
      amount: GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket,
      reason: GAMIFICATION_REWARD_RULES.profileCompleted.reason,
      idempotencyKey: `e2e:gamification-wallet-redeem:${RUN_ID}`,
      metadata: {
        source_type: 'e2e',
        source_id: `gamification-wallet-redeem:${RUN_ID}`,
        rule_key: 'e2eWalletRedeemSmoke',
      },
    })

    const beforeWallet = await fetchWalletFromPage(page)
    assert(beforeWallet.coinBalance === GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket, `expected seeded coin balance ${GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket}, got ${beforeWallet.coinBalance}`)
    assert(beforeWallet.canRedeemTicket, 'expected seeded wallet to be redeemable')
    assert(beforeWallet.paidBalance === 0, `expected initial paid balance 0, got ${beforeWallet.paidBalance}`)

    console.log(`[e2e] Opening ${SITE_URL}/shop/ticket-violet`)
    await page.goto(`${SITE_URL}/shop/ticket-violet`, { waitUntil: 'networkidle0', timeout: 30_000 })
    await page.waitForFunction(
      (coinsPerTicket: number) => document.body.innerText.includes(`Acheter avec ${coinsPerTicket} Love Coins`),
      { timeout: 15_000 },
      GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket
    )
    // The button text is server-rendered; leave React islands a short moment to hydrate their click handlers.
    await new Promise(resolve => setTimeout(resolve, 2_000))

    const opened = await page.evaluate((coinsPerTicket: number) => {
      const buttons = [...document.querySelectorAll('button')]
      const button = buttons.find(candidate => candidate.textContent?.includes(`Acheter avec ${coinsPerTicket} Love Coins`)) as HTMLButtonElement | undefined
      if (!button || button.disabled) return false
      button.click()
      return true
    }, GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket)
    assert(opened, 'expected redeem button to be present and enabled')

    const modalOpened = await page
      .waitForFunction(
        () => document.body.innerText.includes('Confirmer') && document.body.innerText.includes('échange') && document.body.innerText.includes('Oui'),
        { timeout: 10_000 }
      )
      .then(() => true)
      .catch(() => false)

    if (!modalOpened) {
      const debug = await page.evaluate(() => ({
        url: window.location.href,
        buttons: [...document.querySelectorAll('button')].map(button => ({
          text: button.textContent?.replace(/\s+/g, ' ').trim(),
          disabled: button.disabled,
          ariaBusy: button.getAttribute('aria-busy'),
        })).slice(0, 30),
        bodyIncludesConfirm: document.body.innerText.includes('Confirmer'),
        bodySnippet: document.body.innerText.slice(0, 2_000),
      }))
      throw new Error(`expected redeem confirmation modal to open. Debug: ${JSON.stringify(debug)}`)
    }

    const confirmed = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('button')]
      const button = buttons.find(candidate => candidate.textContent?.trim() === 'Oui') as HTMLButtonElement | undefined
      if (!button || button.disabled) return false
      button.click()
      return true
    })
    assert(confirmed, 'expected confirm button to be present and enabled')

    console.log('[e2e] Confirming Love Coins redeem')
    const afterWallet = await waitForWallet(
      page,
      wallet => wallet.coinBalance === 0 && wallet.paidBalance === 1 && !wallet.canRedeemTicket,
      'expected wallet to reflect one redeemed Ticket Violet'
    )

    assert(afterWallet.coinsPerTicket === GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket, `expected coinsPerTicket ${GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket}, got ${afterWallet.coinsPerTicket}`)
    assert(afterWallet.nextTicketCoinsRemaining === GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket, `expected nextTicketCoinsRemaining ${GAMIFICATION_TICKET_REDEMPTION_RULE.coinsPerTicket}, got ${afterWallet.nextTicketCoinsRemaining}`)

    console.log('Gamification wallet redeem E2E smoke OK')
  } finally {
    if (page) await page.close().catch(() => undefined)
    if (browser) {
      if (process.env.E2E_CONNECT_CDP === '1') await browser.disconnect().catch(() => undefined)
      else await browser.close().catch(() => undefined)
    }
    await cleanupUser(db, authUserId).catch(() => undefined)
    await closeClient()
  }
}

await main().catch(error => {
  console.error('[gamification-wallet-redeem.e2e] failed:', error)
  process.exit(1)
})
