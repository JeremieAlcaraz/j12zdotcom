import { existsSync, mkdirSync, readFileSync, readdirSync, utimesSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

import { exportLabel, mimicontentExportDir } from '../../../scripts/mimicontent-export-source.mjs'
import { publishDirectoryAtomically } from './atomic-directory-publication'

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url))
const WEB_ROOT = join(SCRIPT_DIR, '..')
const REPO_ROOT = join(WEB_ROOT, '..', '..')
const MIRROR_MODE = resolveMirrorMode()
const EXPORT_DIR = process.env.J12Z_CONTENT_EXPORT_DIR
  ? join(process.env.J12Z_CONTENT_EXPORT_DIR)
  : defaultExportDir()
const GENERATED_BASE_DIR = join(WEB_ROOT, 'src', 'content', 'generated', 'j12z-content')
const OUTPUT_DIR = join(GENERATED_BASE_DIR, MIRROR_MODE)

const SUPPORTED_SCHEMA_VERSION = '1.0.0'
const TAILNET_MEDIA_HOST_SUFFIX = '.tailnet.example'
const MEDIA_FIELDS = ['image', 'heroImage', 'socialImage', 'gallery', 'media'] as const
const ASTRO_COLLECTIONS = ['articles', 'events', 'offers', 'pages'] as const
const CONTRACT_COLLECTIONS = [...ASTRO_COLLECTIONS, 'topics'] as const

type AstroCollection = (typeof ASTRO_COLLECTIONS)[number]
type ContractCollection = (typeof CONTRACT_COLLECTIONS)[number]

type ManifestEntry = string | { file?: string; id?: string; slug?: string; title?: string }

type ExportManifest = {
  schemaVersion?: string
  exportMode?: string
  generatedAt?: string
  collections?: Partial<Record<ContractCollection | string, ManifestEntry[]>>
}

type ExportRecord = {
  id?: string
  collection?: string
  sourceType?: string
  sourcePath?: string
  slug?: string
  title?: string
  status?: string
  editorialStatus?: string
  lifecycleStatus?: string
  exportMode?: string
  exportedAt?: string
  bodyFormat?: string
  body?: string
  excerpt?: string
  tags?: string[]
  themes?: string[]
  [key: string]: unknown
}

function fail(message: string): never {
  console.error(`[sync:j12z-content] ${message}`)
  process.exit(1)
}


// Without J12Z_CONTENT_EXPORT_DIR, read the committed 'exports', 'j12zdotcom' tree of MimiContent.
function defaultExportDir(): string {
  try {
    return mimicontentExportDir(MIRROR_MODE)
  } catch (error) {
    fail(error instanceof Error ? error.message : String(error))
  }
}

function resolveMirrorMode(): 'prod' | 'dev' {
  const raw = process.env.J12Z_CONTENT_MIRROR ?? 'prod'
  if (raw === 'prod' || raw === 'dev') return raw
  fail(`unsupported J12Z_CONTENT_MIRROR=${JSON.stringify(raw)}; expected prod or dev`)
}

function expectedExportMode(): 'public' | 'preview' {
  return MIRROR_MODE === 'prod' ? 'public' : 'preview'
}

function readJson<T>(path: string): T {
  try {
    return JSON.parse(readFileSync(path, 'utf8')) as T
  } catch (error) {
    fail(`failed to read JSON ${path}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function assertManifest(manifest: ExportManifest): void {
  if (manifest.schemaVersion !== SUPPORTED_SCHEMA_VERSION) {
    fail(`unsupported schemaVersion ${JSON.stringify(manifest.schemaVersion)}; expected ${SUPPORTED_SCHEMA_VERSION}`)
  }
  const expectedMode = expectedExportMode()
  if (manifest.exportMode !== expectedMode) {
    fail(`refusing exportMode ${JSON.stringify(manifest.exportMode)} for ${MIRROR_MODE} mirror; expected ${expectedMode}`)
  }
  if (!manifest.collections || typeof manifest.collections !== 'object') {
    fail('manifest is missing collections')
  }

  for (const key of Object.keys(manifest.collections)) {
    if (!CONTRACT_COLLECTIONS.includes(key as ContractCollection)) {
      fail(`manifest contains unknown collection ${JSON.stringify(key)}`)
    }
  }

  for (const key of CONTRACT_COLLECTIONS) {
    if (!Array.isArray(manifest.collections[key])) {
      fail(`manifest is missing collection ${key}`)
    }
  }
}

function manifestEntryFile(entry: ManifestEntry, collection: string): string {
  if (typeof entry === 'string') return entry
  if (entry && typeof entry.file === 'string') return entry.file
  fail(`manifest collection ${collection} contains an entry without a file path: ${JSON.stringify(entry)}`)
}

function assertPublicMediaOrigins(value: unknown, path: string): void {
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertPublicMediaOrigins(item, `${path}[${index}]`))
    return
  }
  if (!value || typeof value !== 'object') return

  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    const childPath = `${path}.${key}`
    if (key === 'src' && typeof child === 'string') {
      let hostname: string | null = null
      try {
        hostname = new URL(child).hostname
      } catch {
        // Relative and legacy media values are validated by the export schema.
      }
      if (hostname?.endsWith(TAILNET_MEDIA_HOST_SUFFIX)) {
        fail(`${childPath} uses a tailnet-only media origin: ${child}`)
      }
    }
    assertPublicMediaOrigins(child, childPath)
  }
}

function assertRecord(record: ExportRecord, collection: AstroCollection, path: string): void {
  const expectedMode = expectedExportMode()
  if (record.exportMode !== expectedMode) {
    fail(`${path} has exportMode ${JSON.stringify(record.exportMode)}; expected ${expectedMode}`)
  }
  if (record.collection !== collection) {
    fail(`${path} has collection ${JSON.stringify(record.collection)}; expected ${collection}`)
  }
  if (!record.slug || typeof record.slug !== 'string') {
    fail(`${path} is missing slug`)
  }
  if (!record.title || typeof record.title !== 'string') {
    fail(`${path} is missing title`)
  }
  if (typeof record.body !== 'string') {
    fail(`${path} is missing string body`)
  }
  if (expectedMode === 'public') {
    for (const field of MEDIA_FIELDS) {
      assertPublicMediaOrigins(record[field], `${path}.${field}`)
    }
  }
}

function yamlScalar(value: unknown): string {
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  if (value === null) return 'null'
  return JSON.stringify(String(value ?? ''))
}

function yamlLinesForValue(key: string, value: unknown, indent = 0): string[] {
  const pad = ' '.repeat(indent)

  if (Array.isArray(value)) {
    if (value.length === 0) return [`${pad}${key}: []`]

    const lines = [`${pad}${key}:`]
    for (const item of value) {
      if (Array.isArray(item)) {
        lines.push(`${pad}  -`)
        for (const nested of item) lines.push(`${pad}    - ${yamlScalar(nested)}`)
      } else if (item && typeof item === 'object') {
        lines.push(`${pad}  -`)
        for (const [childKey, childValue] of Object.entries(item as Record<string, unknown>)) {
          if (childValue === undefined) continue
          lines.push(...yamlLinesForValue(childKey, childValue, indent + 4))
        }
      } else {
        lines.push(`${pad}  - ${yamlScalar(item)}`)
      }
    }
    return lines
  }

  if (value && typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>).filter(([, v]) => v !== undefined)
    if (entries.length === 0) return [`${pad}${key}: {}`]

    const lines = [`${pad}${key}:`]
    for (const [childKey, childValue] of entries) {
      lines.push(...yamlLinesForValue(childKey, childValue, indent + 2))
    }
    return lines
  }

  return [`${pad}${key}: ${yamlScalar(value)}`]
}

function frontmatter(data: Record<string, unknown>): string {
  const lines = Object.entries(data)
    .filter(([, value]) => value !== undefined)
    .flatMap(([key, value]) => yamlLinesForValue(key, value))
  return `---\n${lines.join('\n')}\n---\n\n`
}

function dateOnly(value: unknown): string | undefined {
  if (!value) return undefined
  const date = new Date(String(value))
  if (Number.isNaN(date.getTime())) return undefined
  return date.toISOString().slice(0, 10)
}

function estimateReadingTime(body: string): string {
  const words = body.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.round(words / 220))
  return `${minutes} min`
}

function imageSrc(value: unknown): string | undefined {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object') {
    const src = (value as Record<string, unknown>).src
    if (typeof src === 'string') return src
  }
  return undefined
}

function countWords(value: string): number {
  return value.trim().split(/\s+/).filter(Boolean).length
}

function titleCaseSlugPart(value: string): string {
  const acronyms: Record<string, string> = {
    ai: 'IA',
    ia: 'IA',
    crm: 'CRM',
    n8n: 'n8n',
    notion: 'Notion',
  }
  const normalized = value.toLowerCase()
  if (acronyms[normalized]) return acronyms[normalized]
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

function compactOfferTitle(record: ExportRecord): string {
  const title = String(record.title ?? '').trim()
  if (!title || countWords(title) <= 3) return title

  const genericSlugParts = new Set(['formation', 'coaching', 'template', 'ticket', 'atelier', 'service', 'product'])
  const slugParts = String(record.slug ?? '')
    .split('-')
    .map(part => part.trim())
    .filter(part => part && !genericSlugParts.has(part))

  const compactFromSlug = slugParts.slice(0, 3).map(titleCaseSlugPart).join(' ')
  if (compactFromSlug) return compactFromSlug

  return title.split(/\s+/).slice(0, 3).join(' ')
}

function websiteOfferType(record: ExportRecord): string {
  const raw = String(record.offerType ?? record.offer_type ?? 'divers')
  const aliases: Record<string, string> = {
    atelier: 'ateliers',
    notion_template: 'templates-notion',
    template: 'templates-notion',
  }
  return aliases[raw] ?? raw
}

// The compiled release only accepts MDX articles, including those without components.
function bodyFormatFor(record: ExportRecord): string | undefined {
  return record.collection === 'articles' ? 'mdx-j12zdotcom' : record.bodyFormat
}

function extensionFor(record: ExportRecord): '.md' | '.mdx' {
  return bodyFormatFor(record) === 'mdx-j12zdotcom' ? '.mdx' : '.md'
}

function commonFrontmatter(record: ExportRecord): Record<string, unknown> {
  return {
    generatedFrom: 'j12z-content',
    generatedBy: 'sync:j12z-content',
    exportId: record.id,
    exportCollection: record.collection,
    sourceType: record.sourceType,
    sourcePath: record.sourcePath,
    exportMode: record.exportMode,
    exportedAt: record.exportedAt,
    bodyFormat: bodyFormatFor(record),
    title: record.title,
    excerpt: record.excerpt,
    themes: record.themes ?? [],
    tags: record.tags ?? [],
    editorialStatus: record.editorialStatus,
  }
}

function articleFrontmatter(record: ExportRecord): Record<string, unknown> {
  const published = dateOnly(record.publishedAt) ?? dateOnly(record.exportedAt) ?? '1970-01-01'
  const body = String(record.body ?? '')
  return {
    ...commonFrontmatter(record),
    draft: false,
    date: published,
    publishedAt: published,
    description: record.seoDescription ?? record.excerpt,
    meta_title: record.seoTitle,
    image: imageSrc(record.image),
    author: record.author ?? 'Jérémie Alcaraz',
    format: record.format,
    level: record.level,
    readingTime: record.readingTime ?? estimateReadingTime(body),
    relatedPosts: record.relatedPosts,
  }
}

function eventFrontmatter(record: ExportRecord): Record<string, unknown> {
  return {
    ...commonFrontmatter(record),
    lifecycleStatus: record.lifecycleStatus,
    time: record.time,
    location: record.location ?? 'En ligne',
    image: record.image ?? '/og-image.jpg',
    socialImage: record.socialImage,
    canonicalFormat: record.canonicalFormat ?? record.format ?? 'atelier',
    mode: record.mode ?? 'en-ligne',
    mascotPosture: record.mascotPosture ?? 'neutral',
    coverStyle: record.coverStyle,
    coverGenerated: record.coverGenerated,
    replayUrl: record.replayUrl,
    eventDate: record.eventDate,
    eventEndDate: record.eventEndDate,
    level: record.level,
    prerequisites: record.prerequisites,
    host: record.host ?? {
      name: 'Jérémie Alcaraz',
      avatar: '/images/jeremie-avatar.webp',
      role: 'Organisateur',
    },
    group: record.group,
    capacity: record.capacity,
    attendeesCount: record.attendeesCount,
    attendees: record.attendees,
    relatedEvents: record.relatedEvents,
  }
}

function offerFrontmatter(record: ExportRecord): Record<string, unknown> {
  const title = compactOfferTitle(record)
  const originalTitle = title !== record.title ? record.title : undefined

  return {
    ...commonFrontmatter(record),
    title,
    originalTitle,
    lifecycleStatus: record.lifecycleStatus,
    subtitle: record.subtitle,
    meta_title: record.seoTitle,
    meta_description: record.seoDescription,
    seoImage: record.socialImage,
    description: record.description ?? record.excerpt ?? record.title,
    type: record.sourceType === 'product' ? 'product' : 'service',
    price: record.price ?? 0,
    priceType: record.priceType,
    currency: record.currency ?? '€',
    isNew: record.isNew ?? false,
    featured: record.featured ?? false,
    cover: record.image ?? '/og-image.jpg',
    gallery: record.gallery ?? [],
    ctaLabel: record.ctaLabel,
    ctaUrl: record.ctaUrl,
    stripePriceId: record.stripePriceId,
    offerType: websiteOfferType(record),
  }
}

function pageFrontmatter(record: ExportRecord): Record<string, unknown> {
  return {
    ...commonFrontmatter(record),
    status: record.status === 'published' ? 'published' : 'draft',
    seo: {
      title: record.seoTitle,
      description: record.seoDescription,
      noindex: false,
    },
    updatedAt: dateOnly(record.updatedAt),
    blocks: record.blocks ?? [],
  }
}

function frontmatterFor(collection: AstroCollection, record: ExportRecord): Record<string, unknown> {
  if (collection === 'articles') return articleFrontmatter(record)
  if (collection === 'events') return eventFrontmatter(record)
  if (collection === 'offers') return offerFrontmatter(record)
  return pageFrontmatter(record)
}

function writeRecord(outputDir: string, collection: AstroCollection, record: ExportRecord): void {
  const ext = extensionFor(record)
  const outputPath = join(outputDir, collection, `${record.slug}${ext}`)
  mkdirSync(dirname(outputPath), { recursive: true })
  const fm = frontmatter(frontmatterFor(collection, record))
  writeFileSync(outputPath, fm + String(record.body ?? '').trimEnd() + '\n')
}

function copyRecordJson(outputDir: string, collection: AstroCollection, record: ExportRecord): void {
  const outputPath = join(outputDir, '_records', collection, `${record.slug}.json`)
  mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, JSON.stringify(record, null, 2) + '\n')
}

function notifyAstroContentWatchers(outputDir: string): void {
  const now = new Date()

  for (const collection of ASTRO_COLLECTIONS) {
    const collectionDir = join(outputDir, collection)
    if (!existsSync(collectionDir)) continue

    for (const entry of readdirSync(collectionDir, { withFileTypes: true })) {
      if (!entry.isFile() || !/\.(?:md|mdx)$/.test(entry.name)) continue
      utimesSync(join(collectionDir, entry.name), now, now)
    }
  }
}

function main(): void {
  const indexPath = join(EXPORT_DIR, 'index.json')
  if (!existsSync(indexPath)) fail(`missing export manifest: ${indexPath}`)

  const manifest = readJson<ExportManifest>(indexPath)
  assertManifest(manifest)

  const counts: Record<string, number> = {}

  publishDirectoryAtomically(OUTPUT_DIR, (stagingDir) => {
    for (const collection of ASTRO_COLLECTIONS) {
      const entries = manifest.collections?.[collection] ?? []
      counts[collection] = entries.length

      for (const entry of entries) {
        const recordFile = manifestEntryFile(entry, collection)
        const recordPath = join(EXPORT_DIR, recordFile)
        const record = readJson<ExportRecord>(recordPath)
        assertRecord(record, collection, recordPath)
        writeRecord(stagingDir, collection, record)
        copyRecordJson(stagingDir, collection, record)
      }
    }

    const topics = manifest.collections?.topics ?? []
    for (const topicEntry of topics) {
      const topicPath = manifestEntryFile(topicEntry, 'topics')
      const src = join(EXPORT_DIR, topicPath)
      const topic = readJson<ExportRecord>(src)
      const slug = topic.slug || basename(topicPath, '.json')
      const out = join(stagingDir, '_records', 'topics', `${slug}.json`)
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, JSON.stringify(topic, null, 2) + '\n')
    }
    counts.topics = topics.length

    // Stable label: the real directory can be temporary or differ between machines.
    const sourceExportDir = exportLabel(MIRROR_MODE)

    const generatedManifest = {
      generatedFrom: 'j12z-content',
      sourceExportDir,
      sourceSchemaVersion: manifest.schemaVersion,
      sourceExportMode: manifest.exportMode,
      sourceGeneratedAt: manifest.generatedAt,
      generatedAt: manifest.generatedAt,
      mirrorMode: MIRROR_MODE,
      outputDir: relative(REPO_ROOT, OUTPUT_DIR),
      collections: counts,
      astroCollections: ASTRO_COLLECTIONS,
      recordJsonDir: '_records',
      note: `Generated ${MIRROR_MODE} directory. Do not edit manually; run the matching pnpm sync:j12z-content command.`,
    }
    writeFileSync(join(stagingDir, 'manifest.json'), JSON.stringify(generatedManifest, null, 2) + '\n')

    const syncCommand = MIRROR_MODE === 'prod'
      ? 'pnpm --filter @jeremie/web sync:j12z-content'
      : 'pnpm --filter @jeremie/web sync:j12z-content:dev'
    const modeNote = MIRROR_MODE === 'prod'
      ? 'Production website content consumes this committed public mirror by default.'
      : 'This local editorial preview mirror can contain draft/review/dev content and must not be committed or used in production.'

    writeFileSync(join(stagingDir, 'README.md'), `# Generated j12z-content ${MIRROR_MODE} mirror\n\nThis directory is generated from the canonical \`j12z-content\` ${MIRROR_MODE} export.\n\n\`\`\`txt\n${sourceExportDir}\n\`\`\`\n\nDo not edit files here manually. Regenerate with:\n\n\`\`\`bash\n${syncCommand}\n\`\`\`\n\n${modeNote}\n`)
  })

  // A directory rename can be invisible to an already-running Astro watcher.
  // Touch only complete published entries so reloads never observe partial MDX.
  notifyAstroContentWatchers(OUTPUT_DIR)

  console.log('[sync:j12z-content] generated Astro mirror')
  console.log(`  export : ${EXPORT_DIR}`)
  console.log(`  output : ${relative(REPO_ROOT, OUTPUT_DIR)}`)
  for (const collection of [...ASTRO_COLLECTIONS, 'topics']) {
    console.log(`  ${collection.padEnd(8)} ${counts[collection] ?? 0}`)
  }
}

main()
