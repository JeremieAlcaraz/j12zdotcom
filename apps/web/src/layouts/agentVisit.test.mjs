import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8')
const base = read('./Base.astro')
const seenScript = base.match(/<script is:inline>([^<]*catAnimationSeen[\s\S]*?)<\/script>/)[1]

// Joue les deux scripts du <head> dans l'ordre, comme un navigateur neuf.
function visit(href, cookie = '') {
  const classes = new Set()
  const storage = new Map()
  const page = { href, cookie }
  const document = {
    get cookie() { return page.cookie },
    set cookie(value) { page.cookie = value.split(';')[0] },
    documentElement: { classList: { add: c => classes.add(c), remove: c => classes.delete(c) } },
    addEventListener() {},
  }
  const localStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
  }
  const history = { state: null, replaceState: (_state, _title, url) => { page.href = String(url) } }
  new Function('document', 'localStorage', 'history', 'location', `${read('./agentVisit.js')}\n${seenScript}`)(
    document, localStorage, history, { href }
  )
  return { skipped: classes.has('cat-seen'), ...page }
}

describe("animation d'accueil et cookie agent", () => {
  test("un visiteur sans cookie voit l'animation", () => {
    expect(visit('https://site.test/blog')).toEqual({ skipped: false, href: 'https://site.test/blog', cookie: '' })
  })

  test("?agent=1 passe l'animation dès la première page et nettoie l'adresse", () => {
    expect(visit('https://site.test/blog?agent=1&tri=date#haut')).toEqual({
      skipped: true, href: 'https://site.test/blog?tri=date#haut', cookie: 'j12z-agent=1',
    })
  })

  test("le cookie seul passe l'animation", () => {
    expect(visit('https://site.test/', 'autre=1; j12z-agent=1').skipped).toBe(true)
  })

  test('le script reste réservé au dev et placé avant la lecture', () => {
    expect(read('./AgentVisit.astro')).toContain('{import.meta.env.DEV && <script')
    expect(base.indexOf('<AgentVisit />')).toBeGreaterThan(-1)
    expect(base.indexOf('<AgentVisit />')).toBeLessThan(base.indexOf("getItem('catAnimationSeen')"))
  })
})
