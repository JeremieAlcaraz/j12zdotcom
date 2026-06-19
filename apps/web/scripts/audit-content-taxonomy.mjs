/**
 * audit:content-taxonomy
 *
 * Script non-bloquant qui inspecte les frontmatters de blog, shop et events
 * et signale les incohérences taxonomiques AVANT de les rendre obligatoires.
 *
 * Usage: pnpm --filter @jeremie/web audit:content-taxonomy
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import matter from 'gray-matter'

// ---------------------------------------------------------------------------
// Enums canoniques
// ---------------------------------------------------------------------------

const ROOT = new URL('../src/content', import.meta.url).pathname
const MODEL_SOURCE = readFileSync(join(ROOT, 'model.ts'), 'utf8')

function readModelStringArray(name) {
  const match = MODEL_SOURCE.match(new RegExp(`export const ${name} = \\[([\\s\\S]*?)\\] as const`))
  if (!match) throw new Error(`Impossible de lire ${name} depuis src/content/model.ts`)
  return [...match[1].matchAll(/'([^']+)'/g)].map(([, value]) => value)
}

const THEMES = new Set(readModelStringArray('THEMES'))
const FORMATS = new Set(readModelStringArray('FORMATS'))
const LEVELS = new Set(readModelStringArray('LEVELS'))
const MODES = new Set(readModelStringArray('MODES'))
const STATUSES = new Set(['draft', 'published', 'archived', 'upcoming', 'past'])
const EDITORIAL_STATUSES = new Set(readModelStringArray('EDITORIAL_STATUSES'))
const EVENT_LIFECYCLE_STATUSES = new Set(readModelStringArray('EVENT_LIFECYCLE_STATUSES'))
const OFFER_LIFECYCLE_STATUSES = new Set(readModelStringArray('OFFER_LIFECYCLE_STATUSES'))

const LEGACY_CATEGORY_MAP = {
  productivite: 'productivite', productivity: 'productivite',
  'bien-etre': 'prendre-soin', sante: 'sante', health: 'sante',
  organisation: 'organisation', organization: 'organisation',
  creativite: 'creativite', numerique: 'numerique', digital: 'numerique',
  automatisation: 'automatisation', automation: 'automatisation',
  'no-code': 'automatisation', ia: 'ai', notion: 'notion',
  freelance: 'freelance', social: 'prendre-soin',
  'bien etre': 'prendre-soin', intelligence: 'ai',
  'intelligence-artificielle': 'ai',
}

function toKebab(str) {
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-').trim()
}

function canMapToTheme(raw) {
  const k = toKebab(raw)
  return THEMES.has(k) || !!LEGACY_CATEGORY_MAP[k]
}

// ---------------------------------------------------------------------------
// Lecture des fichiers
// ---------------------------------------------------------------------------

function collectFiles(dir) {
  const results = []
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    if (statSync(full).isDirectory()) results.push(...collectFiles(full))
    else if (f.match(/\.(md|mdx)$/) && !f.startsWith('-')) results.push(full)
  }
  return results
}

const COLLECTIONS = {
  articles: join(ROOT, 'blog'),
  offers:   join(ROOT, 'shop'),
  events:   join(ROOT, 'events'),
}

// ---------------------------------------------------------------------------
// Audit
// ---------------------------------------------------------------------------

const issues = []
const stats  = {
  articles: 0,
  offers: 0,
  events: 0,
  total: 0,
  withThemes: 0,
  withExcerpt: 0,
  withStatus: 0,
  withEditorialStatus: 0,
  withLifecycleStatus: 0,
}

function warn(file, code, msg) {
  issues.push({ file: relative(ROOT, file), code, msg })
}

for (const [kind, dir] of Object.entries(COLLECTIONS)) {
  const files = collectFiles(dir)
  stats[kind] = files.length
  stats.total += files.length

  for (const file of files) {
    const { data } = matter(readFileSync(file, 'utf8'))
    const slug = file.replace(/\.(md|mdx)$/, '').split('/').pop()

    // --- Themes canoniques ------------------------------------------------
    if (data.themes) {
      stats.withThemes++
      for (const t of data.themes) {
        if (!THEMES.has(t)) warn(file, 'INVALID_THEME', `theme "${t}" non reconnu`)
      }
    } else {
      // Vérifie si les catégories legacy peuvent être mappées
      const cats = data.categories
        ? (Array.isArray(data.categories) ? data.categories : [data.categories])
        : data.category ? [data.category] : []

      const unmappable = cats.filter(c => !canMapToTheme(String(c)))
      if (unmappable.length > 0) {
        warn(file, 'UNMAPPABLE_CATEGORY', `catégories sans mapping canonical: ${unmappable.join(', ')}`)
      }
      if (cats.length === 0) {
        warn(file, 'NO_THEMES', 'aucun theme ni catégorie')
      }
    }

    // --- Excerpt ----------------------------------------------------------
    if (data.excerpt || data.summary || data.description) {
      stats.withExcerpt++
    } else {
      warn(file, 'NO_EXCERPT', 'pas de description ni excerpt')
    }

    // --- Status -----------------------------------------------------------
    if (data.status) {
      stats.withStatus++
      if (kind === 'events') {
        warn(file, 'LEGACY_EVENT_STATUS', '`status` est legacy sur les events ; utiliser `editorialStatus` + `lifecycleStatus`.')
      } else if (!STATUSES.has(data.status)) {
        warn(file, 'INVALID_STATUS', `status "${data.status}" non reconnu`)
      }
    }

    if (data.editorialStatus) {
      stats.withEditorialStatus++
      if (!EDITORIAL_STATUSES.has(data.editorialStatus)) {
        warn(file, 'INVALID_EDITORIAL_STATUS', `editorialStatus "${data.editorialStatus}" non reconnu`)
      }
    } else if (kind === 'events' || kind === 'offers') {
      warn(file, 'NO_EDITORIAL_STATUS', '`editorialStatus` requis pour la visibilité canonique')
    }

    if (data.lifecycleStatus) {
      stats.withLifecycleStatus++
      const allowedLifecycle = kind === 'events' ? EVENT_LIFECYCLE_STATUSES : kind === 'offers' ? OFFER_LIFECYCLE_STATUSES : null
      if (allowedLifecycle && !allowedLifecycle.has(data.lifecycleStatus)) {
        warn(file, 'INVALID_LIFECYCLE_STATUS', `lifecycleStatus "${data.lifecycleStatus}" non reconnu pour ${kind}`)
      }
    } else if (kind === 'events') {
      warn(file, 'NO_LIFECYCLE_STATUS', '`lifecycleStatus` requis pour le cycle de vie event')
    }

    // --- Format (si présent) ----------------------------------------------
    if (data.format && kind !== 'events' && !FORMATS.has(data.format)) {
      warn(file, 'INVALID_FORMAT', `format "${data.format}" non reconnu`)
    }
    if (data.canonicalFormat && !FORMATS.has(data.canonicalFormat)) {
      warn(file, 'INVALID_FORMAT', `canonicalFormat "${data.canonicalFormat}" non reconnu`)
    }

    // --- Level (articles) -------------------------------------------------
    if (data.level && !LEVELS.has(data.level)) {
      warn(file, 'INVALID_LEVEL', `level "${data.level}" non reconnu`)
    }

    // --- Mode (events) ----------------------------------------------------
    if (data.mode && !MODES.has(data.mode)) {
      warn(file, 'INVALID_MODE', `mode "${data.mode}" non reconnu`)
    }

    // --- Slug suspect -----------------------------------------------------
    if (slug && /[A-Z\s]/.test(slug)) {
      warn(file, 'SLUG_CASING', `slug contient des majuscules ou espaces: "${slug}"`)
    }
  }
}

// ---------------------------------------------------------------------------
// Rapport
// ---------------------------------------------------------------------------

const SEP = '─'.repeat(60)

console.log('\n' + SEP)
console.log('  audit:content-taxonomy')
console.log(SEP)

console.log(`\n📦 Contenus analysés`)
console.log(`   articles : ${stats.articles}`)
console.log(`   offers   : ${stats.offers}`)
console.log(`   events   : ${stats.events}`)
console.log(`   total    : ${stats.total}`)

console.log(`\n📊 Couverture canonical (sur ${stats.total} entrées)`)
console.log(`   themes          : ${stats.withThemes}/${stats.total} (${pct(stats.withThemes, stats.total)}%)`)
console.log(`   excerpt         : ${stats.withExcerpt}/${stats.total} (${pct(stats.withExcerpt, stats.total)}%)`)
console.log(`   legacy status   : ${stats.withStatus}/${stats.total} (${pct(stats.withStatus, stats.total)}%)`)
console.log(`   editorialStatus : ${stats.withEditorialStatus}/${stats.total} (${pct(stats.withEditorialStatus, stats.total)}%)`)
console.log(`   lifecycleStatus : ${stats.withLifecycleStatus}/${stats.total} (${pct(stats.withLifecycleStatus, stats.total)}%)`)

if (issues.length === 0) {
  console.log('\n✅ Aucune anomalie détectée\n')
} else {
  const byCode = {}
  for (const i of issues) {
    byCode[i.code] = byCode[i.code] || []
    byCode[i.code].push(i)
  }

  console.log(`\n⚠️  ${issues.length} anomalie(s) détectée(s)\n`)

  for (const [code, list] of Object.entries(byCode)) {
    console.log(`  [${code}] × ${list.length}`)
    for (const { file, msg } of list) {
      console.log(`    · ${file}`)
      console.log(`      ${msg}`)
    }
    console.log()
  }
}

console.log(SEP)
console.log('  Non-bloquant — aucune erreur de build générée')
console.log(SEP + '\n')

// Exit 0 toujours — non-bloquant par conception
process.exit(0)

function pct(n, total) {
  return total === 0 ? 0 : Math.round((n / total) * 100)
}
