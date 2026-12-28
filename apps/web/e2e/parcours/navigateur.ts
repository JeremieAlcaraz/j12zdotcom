import { createRequire } from 'node:module'
import { resolve } from 'node:path'

const require = createRequire(import.meta.url)

/** Chrome du Mac, piloté comme dans gamification-wallet-redeem.e2e.ts, sans accès à l'extérieur. */
export async function openBrowser() {
  const home = process.env.HOME ?? ''
  const candidates = [
    process.env.PUPPETEER_CORE_PATH,
    resolve(home, 'c/skills/browser-tools/node_modules/puppeteer-core'),
    resolve(home, 'c/agents/skills/browser-tools/node_modules/puppeteer-core'),
  ].filter(Boolean) as string[]
  const path = candidates.find(candidate => { try { require.resolve(candidate); return true } catch { return false } })
  if (!path) throw new Error(`puppeteer-core introuvable. Cherché dans : ${candidates.join(', ')}`)

  return require(path).launch({
    executablePath: process.env.CHROME_EXECUTABLE_PATH ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: true,
    args: ['--no-first-run', '--disable-background-networking', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'],
  })
}

/** Clique sur le bouton ou le lien visible qui porte ce texte, une fois la page prête. */
export async function clickText(page: any, text: string, scope = '') {
  const handle = await page.waitForFunction((label: string, root: string) => {
    if (document.querySelector('astro-island[ssr][client="load"]')) return null
    return [...document.querySelectorAll<HTMLElement>(`${root} button, ${root} a, ${root} summary`)]
      .find(element => element.innerText?.trim().includes(label) && element.getClientRects().length) ?? null
  }, { timeout: 15_000 }, text, scope)
  await handle.evaluate((element: HTMLElement) => element.click())
}

export const waitForText = (page: any, text: string) => page.waitForFunction(
  (label: string) => document.body?.innerText.replace(/\s+/g, ' ').includes(label), { timeout: 15_000 }, text,
)

/** Première visite de chaque page : Vite prépare ses fichiers et peut recharger la page, ce qui effacerait une saisie. */
export const warmUp = (browser: any, urls: string[]) => Promise.all(urls.map(async url => {
  const page = await browser.newPage()
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60_000 })
  await Bun.sleep(500)
  await page.close()
}))

/** Joue le parcours et, en cas d'échec, dit où en était la page. */
export async function onPage<T>(page: any, step: () => Promise<T>): Promise<T> {
  try {
    return await step()
  } catch (error) {
    const text = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ' ').slice(0, 800)).catch(() => '')
    throw new Error(`${error instanceof Error ? error.message : error}\nPage : ${page.url()}\n${text}`, { cause: error })
  }
}
