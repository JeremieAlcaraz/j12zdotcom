import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = join(SCRIPT_DIR, '..')
const REPO_ROOT = join(WEB_ROOT, '..', '..')
const GENERATED_ROOT = join(WEB_ROOT, 'src', 'content', 'generated', 'j12z-content', 'prod')
const REPORT_PATH = join(REPO_ROOT, '_docs', 'editorial', 'J12Z-CONTENT-MIRROR-PARITY.md')
const STRICT = process.argv.includes('--strict')

type CollectionName = 'articles' | 'events' | 'offers' | 'pages'

type CollectionConfig = {
  name: CollectionName
  currentDir: string
  generatedDir: string
  currentLabel: string
  generatedLabel: string
  essentialFields: string[]
}

type ContentEntry = {
  slug: string
  path: string
  relPath: string
  data: Record<string, unknown>
  body: string
  bodyHash: string
  public: boolean
  statusSummary: string
  title: string
}

type CollectionReport = {
  config: CollectionConfig
  current: Map<string, ContentEntry>
  generated: Map<string, ContentEntry>
  missingInGenerated: string[]
  publicNewInGenerated: string[]
  extraInGenerated: string[]
  bodyDiffs: string[]
  frontmatterDiffs: Array<{ slug: string; field: string; current: string; generated: string }>
  publicCurrent: string[]
  publicGenerated: string[]
  publicMissingInGenerated: string[]
  publicExtraInGenerated: string[]
}

const collections: CollectionConfig[] = [
  {
    name: 'articles',
    currentDir: join(WEB_ROOT, 'src', 'content', 'blog'),
    generatedDir: join(GENERATED_ROOT, 'articles'),
    currentLabel: 'apps/web/src/content/blog',
    generatedLabel: 'apps/web/src/content/generated/j12z-content/prod/articles',
    essentialFields: ['title', 'editorialStatus', 'themes', 'date', 'publishedAt'],
  },
  {
    name: 'events',
    currentDir: join(WEB_ROOT, 'src', 'content', 'events'),
    generatedDir: join(GENERATED_ROOT, 'events'),
    currentLabel: 'apps/web/src/content/events',
    generatedLabel: 'apps/web/src/content/generated/j12z-content/prod/events',
    essentialFields: ['title', 'editorialStatus', 'lifecycleStatus', 'eventDate', 'eventEndDate', 'canonicalFormat', 'mode', 'location'],
  },
  {
    name: 'offers',
    currentDir: join(WEB_ROOT, 'src', 'content', 'shop'),
    generatedDir: join(GENERATED_ROOT, 'offers'),
    currentLabel: 'apps/web/src/content/shop',
    generatedLabel: 'apps/web/src/content/generated/j12z-content/prod/offers',
    essentialFields: ['title', 'originalTitle', 'editorialStatus', 'lifecycleStatus', 'themes', 'price', 'currency', 'offerType'],
  },
  {
    name: 'pages',
    currentDir: join(WEB_ROOT, 'src', 'content', 'pages'),
    generatedDir: join(GENERATED_ROOT, 'pages'),
    currentLabel: 'apps/web/src/content/pages',
    generatedLabel: 'apps/web/src/content/generated/j12z-content/prod/pages',
    essentialFields: ['title', 'status', 'editorialStatus'],
  },
]

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex').slice(0, 12)
}

function normalizeBody(value: string): string {
  return value.replace(/\r\n/g, '\n').trim()
}

function normalizeValue(value: unknown): string {
  if (value === undefined) return '—'
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  if (Array.isArray(value)) return JSON.stringify(value)
  if (value && typeof value === 'object') return JSON.stringify(value)

  const asString = String(value)
  const dateMatch = asString.match(/^(\d{4}-\d{2}-\d{2})T00:00:00\.000Z$/)
  if (dateMatch) return dateMatch[1]!
  return asString
}

function listContentFiles(dir: string): string[] {
  if (!existsSync(dir)) return []

  const files: string[] = []
  function walk(current: string): void {
    for (const name of readdirSync(current)) {
      if (name.startsWith('.')) continue
      const full = join(current, name)
      const stat = statSync(full)
      if (stat.isDirectory()) {
        walk(full)
      } else if (/\.(md|mdx)$/.test(name) && !name.startsWith('-')) {
        files.push(full)
      }
    }
  }
  walk(dir)
  return files.sort()
}

function slugFor(root: string, file: string): string {
  const raw = relative(root, file).replace(/\\/g, '/').replace(/\.(md|mdx)$/, '')
  return raw.endsWith('/index') ? raw.slice(0, -'/index'.length) : raw
}

function isPublic(collection: CollectionName, data: Record<string, unknown>, generated: boolean): boolean {
  if (generated && data.exportMode !== 'public') return false

  if (collection === 'pages') {
    return data.status === 'published' || data.editorialStatus === 'published'
  }

  if (data.lifecycleStatus === 'archived') return false
  return data.editorialStatus === 'published'
}

function statusSummary(collection: CollectionName, data: Record<string, unknown>): string {
  if (collection === 'pages') {
    return `status=${normalizeValue(data.status)} editorial=${normalizeValue(data.editorialStatus)}`
  }
  return `editorial=${normalizeValue(data.editorialStatus)} lifecycle=${normalizeValue(data.lifecycleStatus)}`
}

function readEntries(root: string, collection: CollectionName, generated: boolean): Map<string, ContentEntry> {
  const map = new Map<string, ContentEntry>()
  for (const file of listContentFiles(root)) {
    const parsed = matter(readFileSync(file, 'utf8'))
    const slug = slugFor(root, file)
    const body = normalizeBody(parsed.content)
    const data = parsed.data as Record<string, unknown>
    map.set(slug, {
      slug,
      path: file,
      relPath: relative(REPO_ROOT, file),
      data,
      body,
      bodyHash: sha256(body),
      public: isPublic(collection, data, generated),
      statusSummary: statusSummary(collection, data),
      title: String(data.title ?? '—'),
    })
  }
  return map
}

function compareCollection(config: CollectionConfig): CollectionReport {
  const current = readEntries(config.currentDir, config.name, false)
  const generated = readEntries(config.generatedDir, config.name, true)

  const currentSlugs = [...current.keys()].sort()
  const generatedSlugs = [...generated.keys()].sort()
  const missingInGenerated = currentSlugs.filter(slug => !generated.has(slug))
  const extraInGenerated = generatedSlugs.filter(slug => !current.has(slug))
  const shared = currentSlugs.filter(slug => generated.has(slug))

  const bodyDiffs = shared.filter(slug => current.get(slug)!.body !== generated.get(slug)!.body)
  const frontmatterDiffs: CollectionReport['frontmatterDiffs'] = []

  for (const slug of shared) {
    const c = current.get(slug)!
    const g = generated.get(slug)!
    for (const field of config.essentialFields) {
      const currentValue = normalizeValue(c.data[field])
      const generatedValue = normalizeValue(g.data[field])
      if (currentValue !== generatedValue) {
        frontmatterDiffs.push({ slug, field, current: currentValue, generated: generatedValue })
      }
    }
  }

  const publicCurrent = currentSlugs.filter(slug => current.get(slug)!.public)
  const publicGenerated = generatedSlugs.filter(slug => generated.get(slug)!.public)

  return {
    config,
    current,
    generated,
    missingInGenerated,
    extraInGenerated,
    bodyDiffs,
    frontmatterDiffs,
    publicCurrent,
    publicGenerated,
    publicMissingInGenerated: publicCurrent.filter(slug => !generated.has(slug) || !generated.get(slug)!.public),
    // A slug unknown to the legacy Astro files is new MimiContent content, not a mismatch.
    publicExtraInGenerated: publicGenerated.filter(slug => current.has(slug) && !current.get(slug)!.public),
    publicNewInGenerated: publicGenerated.filter(slug => !current.has(slug)),
  }
}

function markdownTable(headers: string[], rows: string[][]): string {
  if (rows.length === 0) return '_None._\n'
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map(row => `| ${row.map(cell => String(cell).replace(/\n/g, '<br>')).join(' | ')} |`),
  ].join('\n') + '\n'
}

function entryLink(entry: ContentEntry | undefined): string {
  return entry ? `\`${entry.relPath}\`` : '—'
}

function buildReport(reports: CollectionReport[]): string {
  const blockers = reports.flatMap(report => [
    ...report.publicMissingInGenerated.map(slug => `${report.config.name}: public current missing in generated — ${slug}`),
    ...report.publicExtraInGenerated.map(slug => `${report.config.name}: generated public extra vs current public — ${slug}`),
  ])

  const lines: string[] = []
  lines.push('# J12Z content mirror parity report')
  lines.push('')
  lines.push('Issue: [#1126](https://host.tailnet.example/jeremiealcaraz/j12zdotcom/issues/1126)')
  lines.push('')
  lines.push('## Purpose')
  lines.push('')
  lines.push('This report compares the current Astro content files with the generated `j12z-content` production mirror.')
  lines.push('')
  lines.push('The production mirror must not unintentionally add content, remove content, change public URLs, or change bodies. Any mismatch below needs an explicit decision before collection wiring or release changes.')
  lines.push('')
  lines.push('## Summary')
  lines.push('')
  lines.push(markdownTable(
    ['Collection', 'Current files', 'Generated files', 'Current public', 'Generated public', 'Missing all', 'Extra all', 'Body diffs', 'Public blockers'],
    reports.map(report => [
      report.config.name,
      String(report.current.size),
      String(report.generated.size),
      String(report.publicCurrent.length),
      String(report.publicGenerated.length),
      String(report.missingInGenerated.length),
      String(report.extraInGenerated.length),
      String(report.bodyDiffs.length),
      String(report.publicMissingInGenerated.length + report.publicExtraInGenerated.length),
    ]),
  ))

  lines.push('## Blocking public parity findings')
  lines.push('')
  if (blockers.length === 0) {
    lines.push('_No public parity blockers detected._')
  } else {
    for (const blocker of blockers) lines.push(`- ${blocker}`)
  }
  lines.push('')

  for (const report of reports) {
    const { config } = report
    lines.push(`## ${config.name}`)
    lines.push('')
    lines.push(`Current source: \`${config.currentLabel}\``)
    lines.push(`Generated source: \`${config.generatedLabel}\``)
    lines.push('')

    lines.push('### Public set comparison')
    lines.push('')
    lines.push(markdownTable(
      ['Type', 'Slug', 'Current', 'Generated', 'Current status', 'Generated status', 'Recommended next step'],
      [
        ...report.publicMissingInGenerated.map(slug => {
          const current = report.current.get(slug)
          const generated = report.generated.get(slug)
          return ['missing generated public', slug, entryLink(current), entryLink(generated), current?.statusSummary ?? '—', generated?.statusSummary ?? '—', 'Decision needed in #1127; likely fix canonical/export or intentional exclusion.']
        }),
        ...report.publicExtraInGenerated.map(slug => {
          const current = report.current.get(slug)
          const generated = report.generated.get(slug)
          return ['extra generated public', slug, entryLink(current), entryLink(generated), current?.statusSummary ?? '—', generated?.statusSummary ?? '—', 'Decision needed in #1127; likely status/filter/slug mapping.']
        }),
      ],
    ))

    lines.push('### All-record slug comparison')
    lines.push('')
    lines.push(markdownTable(
      ['Type', 'Slug', 'Current', 'Generated', 'Current status', 'Generated status', 'Initial classification'],
      [
        ...report.missingInGenerated.map(slug => {
          const current = report.current.get(slug)
          const likelyIntentional = current && !current.public ? 'possibly intentional non-public omission' : 'needs decision'
          return ['missing generated', slug, entryLink(current), '—', current?.statusSummary ?? '—', '—', likelyIntentional]
        }),
        ...report.extraInGenerated.map(slug => {
          const generated = report.generated.get(slug)
          return ['extra generated', slug, '—', entryLink(generated), '—', generated?.statusSummary ?? '—', generated?.public ? 'new public content from MimiContent' : 'possibly intentional']
        }),
      ],
    ))

    lines.push('### Body differences for shared slugs')
    lines.push('')
    lines.push(markdownTable(
      ['Slug', 'Current hash', 'Generated hash', 'Current path', 'Generated path', 'Recommended next step'],
      report.bodyDiffs.map(slug => {
        const current = report.current.get(slug)!
        const generated = report.generated.get(slug)!
        return [slug, current.bodyHash, generated.bodyHash, entryLink(current), entryLink(generated), 'Diff body; decide whether canonical should be updated or generated body should match current.']
      }),
    ))

    lines.push('### Essential frontmatter differences for shared slugs')
    lines.push('')
    lines.push(markdownTable(
      ['Slug', 'Field', 'Current', 'Generated'],
      report.frontmatterDiffs.map(diff => [diff.slug, diff.field, diff.current, diff.generated]),
    ))
  }

  lines.push('## Overall recommendations')
  lines.push('')
  lines.push('1. Keep Astro collections on the generated production mirror only while public blockers remain zero.')
  lines.push('2. Make explicit editorial/product decisions for each mismatch, especially slug changes and public article count changes.')
  lines.push('3. Treat non-public omissions as acceptable for the production mirror; local editorial preview uses the guarded `generated/j12z-content/dev` mirror from `exports/j12zdotcom/dev`.')
  lines.push('4. Prefer preserving existing public URLs unless there is an explicit redirect plan.')
  lines.push('5. Keep SurrealDB as a derived read model; parity must be established at the Astro content source level first.')
  lines.push('')
  lines.push('## Commands')
  lines.push('')
  lines.push('```bash')
  lines.push('pnpm --filter @jeremie/web sync:j12z-content')
  lines.push('pnpm --filter @jeremie/web compare:j12z-content')
  lines.push('pnpm --filter @jeremie/web compare:j12z-content:strict')
  lines.push('```')
  lines.push('')
  lines.push('`compare:j12z-content:strict` fails only when public parity blockers remain.')
  lines.push('')

  return lines.join('\n')
}

function main(): void {
  if (!existsSync(GENERATED_ROOT)) {
    console.error(`Generated mirror missing: ${GENERATED_ROOT}`)
    console.error('Run: pnpm --filter @jeremie/web sync:j12z-content')
    process.exit(1)
  }

  const reports = collections.map(compareCollection)
  const report = buildReport(reports)
  mkdirSync(dirname(REPORT_PATH), { recursive: true })
  writeFileSync(REPORT_PATH, report)

  const publicBlockers = reports.reduce((sum, r) => sum + r.publicMissingInGenerated.length + r.publicExtraInGenerated.length, 0)
  const bodyDiffs = reports.reduce((sum, r) => sum + r.bodyDiffs.length, 0)

  console.log('[compare:j12z-content] wrote parity report')
  console.log(`  report          : ${relative(REPO_ROOT, REPORT_PATH)}`)
  console.log(`  public blockers : ${publicBlockers}`)
  for (const r of reports) for (const slug of r.publicNewInGenerated) console.log(`  new content     : ${r.config.name}/${slug}`)
  console.log(`  body diffs      : ${bodyDiffs}`)

  if (STRICT && publicBlockers > 0) {
    console.error('[compare:j12z-content] strict mode failed: public parity blockers remain')
    process.exit(1)
  }
}

main()
