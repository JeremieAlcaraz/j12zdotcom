import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import path from 'node:path'
type Frontmatter = Record<string, unknown>

type OfferInventoryItem = {
  slug: string
  title: string
  type: string
  offerType: string
  status: string
  editorialStatus: string
  lifecycleStatus: string
  visibleInDev: boolean
  visibleInProd: boolean
  renderer: 'declarative' | 'standard'
  price: number | null
  currency: string
  priceType: string
  cover: string
  galleryCount: number
  placeholderCount: number
  placeholders: string[]
  hasCtaLabel: boolean
  hasCtaUrl: boolean
  source: string
}

type Summary = {
  generatedAt: string
  sourceDir: string
  reportDir: string
  totals: {
    offers: number
    visibleInDev: number
    visibleInProd: number
    placeholders: number
    declarative: number
    standard: number
    missingLifecycleStatus: number
    servicesWithoutCtaUrl: number
  }
  byEditorialStatus: Record<string, number>
  byLifecycleStatus: Record<string, number>
  byType: Record<string, number>
}

const repoRoot = path.resolve(new URL('../../..', import.meta.url).pathname)
const sourceDir = path.join(repoRoot, 'apps/web/src/content/shop')
const reportDir = path.join(repoRoot, 'tmp/reports/shop-inventory')
const productPageConfigPath = path.join(repoRoot, 'apps/web/src/features/shop/content/productPageConfig.ts')

function parseScalar(value: string): unknown {
  const trimmed = value.trim()
  if (!trimmed) return ''
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return trimmed.slice(1, -1)
  }
  if (trimmed === 'true') return true
  if (trimmed === 'false') return false
  const numberValue = Number(trimmed)
  if (Number.isFinite(numberValue) && /^-?\d+(\.\d+)?$/.test(trimmed)) return numberValue
  return trimmed
}

function parseFrontmatter(source: string): Frontmatter {
  const match = source.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const data: Frontmatter = {}
  const lines = match[1].split('\n')
  let currentArrayKey: string | null = null
  let currentBlockKey: string | null = null
  let currentBlockValue: string[] = []

  function flushBlock() {
    if (currentBlockKey) {
      data[currentBlockKey] = currentBlockValue.join('\n').trim()
      currentBlockKey = null
      currentBlockValue = []
    }
  }

  for (const line of lines) {
    if (currentBlockKey && /^\s+/.test(line)) {
      currentBlockValue.push(line.trim())
      continue
    }

    flushBlock()

    const arrayItem = line.match(/^\s*-\s*(.*)$/)
    if (arrayItem && currentArrayKey) {
      ;(data[currentArrayKey] as unknown[]).push(parseScalar(arrayItem[1]))
      continue
    }

    const keyValue = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
    if (!keyValue) continue

    const [, key, rawValue] = keyValue
    if (rawValue.trim() === '') {
      data[key] = []
      currentArrayKey = key
      continue
    }

    currentArrayKey = null
    if (rawValue.trim() === '>' || rawValue.trim() === '|') {
      currentBlockKey = key
      currentBlockValue = []
      continue
    }

    data[key] = parseScalar(rawValue)
  }

  flushBlock()
  return data
}

function stringify(value: unknown, fallback = ''): string {
  if (value === null || value === undefined) return fallback
  return String(value)
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.map((entry) => stringify(entry).trim()).filter(Boolean)
}

function isPlaceholderAsset(value: string): boolean {
  return /picsum\.photos|placehold\.co|placeholder/i.test(value)
}

function isVisibleInDev(data: Frontmatter): boolean {
  const editorialStatus = stringify(data.editorialStatus)
  const lifecycleStatus = stringify(data.lifecycleStatus)
  return Boolean(editorialStatus) && lifecycleStatus !== 'archived'
}

function isVisibleInProd(data: Frontmatter): boolean {
  const editorialStatus = stringify(data.editorialStatus)
  const lifecycleStatus = stringify(data.lifecycleStatus)
  return editorialStatus === 'published' && lifecycleStatus !== 'archived'
}

function countBy(items: OfferInventoryItem[], key: keyof OfferInventoryItem): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, item) => {
    const value = stringify(item[key], 'missing') || 'missing'
    acc[value] = (acc[value] ?? 0) + 1
    return acc
  }, {})
}

async function getDeclarativeSlugs(): Promise<Set<string>> {
  if (!existsSync(productPageConfigPath)) return new Set()
  const source = await readFile(productPageConfigPath, 'utf8')
  const matches = Array.from(source.matchAll(/['"]([a-z0-9-]+)['"]\s*:\s*productPageConfigSchema\.parse/g))
  return new Set(matches.map((match) => match[1]).filter(Boolean))
}

async function readInventory(): Promise<OfferInventoryItem[]> {
  const declarativeSlugs = await getDeclarativeSlugs()
  const files = (await readdir(sourceDir)).filter((file) => file.endsWith('.md')).sort()

  const items = await Promise.all(files.map(async (file) => {
    const absolutePath = path.join(sourceDir, file)
    const relativePath = path.relative(repoRoot, absolutePath)
    const slug = file.replace(/\.md$/, '')
    const data = parseFrontmatter(await readFile(absolutePath, 'utf8'))
    const gallery = toStringArray(data.gallery)
    const assets = [stringify(data.cover), ...gallery].filter(Boolean)
    const placeholders = assets.filter(isPlaceholderAsset)

    return {
      slug,
      title: stringify(data.title, slug),
      type: stringify(data.type, 'unknown'),
      offerType: stringify(data.offerType ?? data.offerKind, 'unknown'),
      status: stringify(data.status, 'missing'),
      editorialStatus: stringify(data.editorialStatus, 'missing'),
      lifecycleStatus: stringify(data.lifecycleStatus, 'missing'),
      visibleInDev: isVisibleInDev(data),
      visibleInProd: isVisibleInProd(data),
      renderer: declarativeSlugs.has(slug) ? 'declarative' : 'standard',
      price: toNumber(data.price),
      currency: stringify(data.currency, '€'),
      priceType: stringify(data.priceType),
      cover: stringify(data.cover),
      galleryCount: gallery.length,
      placeholderCount: placeholders.length,
      placeholders,
      hasCtaLabel: Boolean(stringify(data.ctaLabel).trim()),
      hasCtaUrl: Boolean(stringify(data.ctaUrl).trim()),
      source: relativePath,
    } satisfies OfferInventoryItem
  }))

  return items.sort((a, b) => a.slug.localeCompare(b.slug))
}

function makeSummary(items: OfferInventoryItem[]): Summary {
  return {
    generatedAt: new Date().toISOString(),
    sourceDir: path.relative(repoRoot, sourceDir),
    reportDir: path.relative(repoRoot, reportDir),
    totals: {
      offers: items.length,
      visibleInDev: items.filter((item) => item.visibleInDev).length,
      visibleInProd: items.filter((item) => item.visibleInProd).length,
      placeholders: items.reduce((sum, item) => sum + item.placeholderCount, 0),
      declarative: items.filter((item) => item.renderer === 'declarative').length,
      standard: items.filter((item) => item.renderer === 'standard').length,
      missingLifecycleStatus: items.filter((item) => item.lifecycleStatus === 'missing').length,
      servicesWithoutCtaUrl: items.filter((item) => item.visibleInProd && item.type === 'service' && !item.hasCtaUrl).length,
    },
    byEditorialStatus: countBy(items, 'editorialStatus'),
    byLifecycleStatus: countBy(items, 'lifecycleStatus'),
    byType: countBy(items, 'type'),
  }
}

function yesNo(value: boolean): string {
  return value ? 'yes' : 'no'
}

function formatPrice(item: OfferInventoryItem): string {
  if (item.price === null) return 'n/a'
  const prefix = item.priceType === 'from' ? 'from ' : ''
  return `${prefix}${item.price} ${item.currency}`.trim()
}

function markdownTable(items: OfferInventoryItem[]): string {
  const rows = items.map((item) => [
    `\`${item.slug}\``,
    item.title,
    item.type,
    item.offerType,
    item.editorialStatus,
    item.lifecycleStatus,
    yesNo(item.visibleInProd),
    item.renderer,
    formatPrice(item),
    item.placeholderCount.toString(),
    item.hasCtaUrl ? 'url' : (item.hasCtaLabel ? 'label' : 'missing'),
  ])

  return [
    '| Slug | Title | Type | Offer type | Editorial | Lifecycle | Prod | Renderer | Price | Placeholders | CTA |',
    '|---|---|---|---|---|---|---|---|---:|---:|---|',
    ...rows.map((row) => `| ${row.join(' | ')} |`),
  ].join('\n')
}

function summaryMarkdown(summary: Summary): string {
  return [
    `Generated: ${summary.generatedAt}`,
    `Source: \`${summary.sourceDir}\``,
    '',
    `- Offers: **${summary.totals.offers}**`,
    `- Visible in dev: **${summary.totals.visibleInDev}**`,
    `- Visible in prod: **${summary.totals.visibleInProd}**`,
    `- Placeholder assets: **${summary.totals.placeholders}**`,
    `- Renderer: declarative=${summary.totals.declarative}, standard=${summary.totals.standard}`,
    `- Missing lifecycleStatus: **${summary.totals.missingLifecycleStatus}**`,
    `- Public services without ctaUrl: **${summary.totals.servicesWithoutCtaUrl}**`,
  ].join('\n')
}

function inventoryMarkdown(items: OfferInventoryItem[], summary: Summary): string {
  return [
    '# Shop inventory report',
    '',
    '<!-- Generated by `just shop-inventory`. Do not commit reports from tmp/. -->',
    '',
    '## Summary',
    '',
    summaryMarkdown(summary),
    '',
    '## Offers',
    '',
    markdownTable(items),
    '',
  ].join('\n')
}

function placeholdersMarkdown(items: OfferInventoryItem[], summary: Summary): string {
  const withPlaceholders = items.filter((item) => item.placeholderCount > 0)
  const lines = [
    '# Shop placeholder assets report',
    '',
    '<!-- Generated by `just shop-inventory`. Do not commit reports from tmp/. -->',
    '',
    summaryMarkdown(summary),
    '',
  ]

  if (withPlaceholders.length === 0) {
    lines.push('No placeholder assets detected.', '')
    return lines.join('\n')
  }

  lines.push('| Slug | Prod | Placeholder assets |', '|---|---|---|')
  for (const item of withPlaceholders) {
    lines.push(`| \`${item.slug}\` | ${yesNo(item.visibleInProd)} | ${item.placeholders.map((asset) => `\`${asset}\``).join('<br>')} |`)
  }
  lines.push('')
  return lines.join('\n')
}

async function main(): Promise<void> {
  const items = await readInventory()
  const summary = makeSummary(items)

  await mkdir(reportDir, { recursive: true })
  await writeFile(path.join(reportDir, 'inventory.json'), `${JSON.stringify(items, null, 2)}\n`)
  await writeFile(path.join(reportDir, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`)
  await writeFile(path.join(reportDir, 'inventory.md'), inventoryMarkdown(items, summary))
  await writeFile(path.join(reportDir, 'placeholders.md'), placeholdersMarkdown(items, summary))

  console.log(`Shop inventory generated in ${path.relative(repoRoot, reportDir)}`)
  console.log(`offers=${summary.totals.offers} prod=${summary.totals.visibleInProd} dev=${summary.totals.visibleInDev} placeholders=${summary.totals.placeholders}`)
}

main().catch((error) => {
  console.error('[shop-inventory] failed:', error)
  process.exit(1)
})
