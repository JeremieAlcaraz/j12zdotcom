/**
 * sync:content
 *
 * Synchronise les collections Astro (blog, shop, events) vers la table
 * `content` SurrealDB (read model cross-content).
 *
 * Le body MDX n'est jamais envoyé en DB — Astro reste source de vérité du rendu.
 *
 * Usage:
 *   pnpm --filter @jeremie/web sync:content             # sync réel
 *   pnpm --filter @jeremie/web sync:content -- --dry-run # log sans écrire
 */

import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import matter from 'gray-matter'
import { createClient, closeClient, makeSurrealContentRepository } from '@jeremie/db'
import type { UpsertContentInput, ContentKind, ContentStatus } from '@jeremie/db'
import { RECOMMENDATIONS } from '../src/content/recommendations.seed'

// ---------------------------------------------------------------------------
// Args
// ---------------------------------------------------------------------------

const DRY_RUN = process.argv.includes('--dry-run')

// ---------------------------------------------------------------------------
// Enums canoniques (miroir de src/content/model.ts)
// ---------------------------------------------------------------------------

const THEMES = new Set([
  'notion', 'automatisation', 'ai', 'sante', 'prendre-soin',
  'productivite', 'creativite', 'numerique', 'organisation', 'freelance',
])

const LEGACY_MAP: Record<string, string> = {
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

function toKebab(str: string): string {
  return str.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, '-').trim()
}

function toThemes(raws: string[]): string[] {
  const result: string[] = []
  for (const raw of raws) {
    const k = toKebab(raw)
    if (THEMES.has(k)) result.push(k)
    else if (LEGACY_MAP[k]) result.push(LEGACY_MAP[k]!)
  }
  return [...new Set(result)]
}

function toExcerpt(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length <= max ? clean : clean.slice(0, max - 1) + '…'
}

function draftToStatus(draft?: boolean): ContentStatus {
  return draft === true ? 'draft' : 'published'
}

function isPastToStatus(isPast?: boolean): ContentStatus {
  return isPast === true ? 'past' : 'upcoming'
}

// ---------------------------------------------------------------------------
// Lecture des fichiers
// ---------------------------------------------------------------------------

const ROOT = new URL('../src/content', import.meta.url).pathname

function collectFiles(dir: string): string[] {
  const results: string[] = []
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    if (statSync(full).isDirectory()) results.push(...collectFiles(full))
    else if (f.match(/\.(md|mdx)$/) && !f.startsWith('-')) results.push(full)
  }
  return results
}

const COLLECTIONS: Record<string, { dir: string; kind: ContentKind; urlBase: string }> = {
  articles: { dir: join(ROOT, 'blog'),   kind: 'article', urlBase: '/blog' },
  offers:   { dir: join(ROOT, 'shop'),   kind: 'offer',   urlBase: '/shop' },
  events:   { dir: join(ROOT, 'events'), kind: 'event',   urlBase: '/events' },
}

// ---------------------------------------------------------------------------
// Normalisation frontmatter → UpsertContentInput
// ---------------------------------------------------------------------------

function normalizeRecord(
  file: string,
  kind: ContentKind,
  urlBase: string,
): UpsertContentInput | null {
  const { data } = matter(readFileSync(file, 'utf8'))
  const slug = file.replace(/\.(md|mdx)$/, '').split('/').pop()
  if (!slug || slug.startsWith('-')) return null

  const title: string = data.title
  if (!title) return null

  let themes: string[] = []
  let status: ContentStatus = 'published'
  let excerpt: string | undefined
  let publishedAt: Date | undefined
  let image: string | undefined
  let format: string | undefined
  let level: string | undefined
  let mode: string | undefined

  if (kind === 'article') {
    themes = data.themes?.length ? data.themes : toThemes(
      Array.isArray(data.categories) ? data.categories : data.categories ? [data.categories] : []
    )
    status = data.status ?? draftToStatus(data.draft)
    excerpt = data.excerpt ?? (data.description ? toExcerpt(data.description) : undefined)
    publishedAt = data.publishedAt ? new Date(data.publishedAt)
      : data.date ? new Date(data.date) : undefined
    image = typeof data.image === 'string' ? data.image : data.image?.src
    format = data.format
    level = data.level
  }

  if (kind === 'offer') {
    themes = data.themes?.length ? data.themes : toThemes(
      Array.isArray(data.categories) ? data.categories : data.categories ? [data.categories] : []
    )
    status = data.status ?? draftToStatus(data.draft)
    excerpt = data.excerpt ?? data.summary ?? (data.description ? toExcerpt(data.description) : undefined)
    image = data.cover
  }

  if (kind === 'event') {
    themes = data.themes?.length ? data.themes : toThemes(
      data.category ? [data.category] : []
    )
    status = data.status ?? isPastToStatus(data.isPast)
    excerpt = data.excerpt
    format = data.canonicalFormat ?? data.format
    mode = data.mode
  }

  return {
    id: slug,
    kind,
    title,
    excerpt,
    themes,
    status,
    format,
    level,
    mode,
    url: `${urlBase}/${slug}`,
    image,
    publishedAt,
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const SEP = '─'.repeat(60)

console.log('\n' + SEP)
console.log(`  sync:content${DRY_RUN ? ' [DRY-RUN]' : ''}`)
console.log(SEP + '\n')

const records: UpsertContentInput[] = []
const skipped: string[] = []

for (const [name, { dir, kind, urlBase }] of Object.entries(COLLECTIONS)) {
  const files = collectFiles(dir)
  for (const file of files) {
    const record = normalizeRecord(file, kind, urlBase)
    if (record) {
      records.push(record)
    } else {
      skipped.push(relative(ROOT, file))
    }
  }
  console.log(`  ${name.padEnd(10)} ${files.length} fichiers`)
}

console.log(`\n  Total : ${records.length} records à synchroniser`)
if (skipped.length > 0) {
  console.log(`  Ignorés : ${skipped.length} (sans titre ou index)`)
  for (const f of skipped) console.log(`    · ${f}`)
}

if (DRY_RUN) {
  console.log('\n📋 Aperçu des records (dry-run)\n')
  for (const r of records) {
    console.log(`  [${r.kind}] ${r.id}`)
    console.log(`    title   : ${r.title}`)
    console.log(`    themes  : ${r.themes.join(', ') || '—'}`)
    console.log(`    status  : ${r.status}`)
    console.log(`    url     : ${r.url}`)
    if (r.excerpt) console.log(`    excerpt : ${r.excerpt.slice(0, 80)}…`)
    console.log()
  }

  console.log(`\n🔗 Aperçu des relations recommends (${RECOMMENDATIONS.length})\n`)
  for (const r of RECOMMENDATIONS) {
    console.log(`  content:${r.from} → content:${r.to}`)
    console.log(`    weight  : ${r.weight}  curated: ${r.curated}`)
    if (r.why) console.log(`    why     : ${r.why}`)
    console.log()
  }

  console.log(SEP)
  console.log('  Dry-run — aucune écriture en DB')
  console.log(SEP + '\n')
  process.exit(0)
}

// Sync réel
console.log('\n⬆️  Connexion à SurrealDB...\n')

try {
  const db = await createClient()
  const repo = makeSurrealContentRepository(db)

  let synced = 0
  let errors = 0

  for (const record of records) {
    try {
      await repo.upsert(record)
      console.log(`  ✅ ${record.kind}:${record.id}`)
      synced++
    } catch (err) {
      console.error(`  ❌ ${record.kind}:${record.id} — ${err instanceof Error ? err.message : String(err)}`)
      errors++
    }
  }

  // ── Seed des relations recommends ────────────────────────────────────────
  console.log('\n🔗 Seed des relations recommends...\n')

  let edgesSynced = 0
  let edgesSkipped = 0
  let edgesErrors = 0

  for (const r of RECOMMENDATIONS) {
    const from = `content:\`${r.from}\``
    const to   = `content:\`${r.to}\``
    try {
      // Vérifie si l'edge existe déjà pour éviter les doublons
      const existing = await db.query<any[][]>(
        `SELECT id FROM recommends WHERE in = ${from} AND out = ${to} AND curated = true`
      )
      if (existing?.[0]?.length) {
        console.log(`  ⏭  ${r.from} → ${r.to} (déjà existant)`)
        edgesSkipped++
        continue
      }
      await db.query(
        `RELATE ${from}->recommends->${to} SET weight=$weight, curated=$curated, why=$why, created_at=time::now()`,
        { weight: r.weight, curated: r.curated, why: r.why ?? null }
      )
      console.log(`  ✅ ${r.from} → ${r.to}`)
      edgesSynced++
    } catch (err) {
      console.error(`  ❌ ${r.from} → ${r.to} — ${err instanceof Error ? err.message : String(err)}`)
      edgesErrors++
    }
  }

  await closeClient()

  console.log('\n' + SEP)
  console.log(`  Sync terminé : ${synced} records ok, ${errors} erreurs`)
  console.log(`  Relations    : ${edgesSynced} créées, ${edgesSkipped} ignorées, ${edgesErrors} erreurs`)
  console.log(SEP + '\n')

  process.exit(errors > 0 || edgesErrors > 0 ? 1 : 0)
} catch (err) {
  console.error('\n❌ Erreur de connexion SurrealDB :', err)
  console.log('   Vérifie que la DB est démarrée : just db-start\n')
  process.exit(1)
}
