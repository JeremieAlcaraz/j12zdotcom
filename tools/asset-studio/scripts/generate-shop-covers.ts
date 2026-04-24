import fs from 'node:fs/promises'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ShopCoverSVG } from '../src/components/svg/ShopCoverSVG'
import type {
  ShopCoverFormat,
  ShopCoverPreset,
  ShopCoverSpec,
  ShopCoverTypology,
  ShopCoverVariant,
} from '../src/types/shop-cover'

type CliOptions = {
  source: string
  requirements: string
  out: string
  slugs?: Set<string>
  imagesDir?: string
  image?: string
  dryRun: boolean
}

type OfferFrontmatter = {
  title?: string
}

type RequirementRow = {
  slug: string
  typology: ShopCoverTypology
  visibilityPriority: 'public_now' | 'draft_later'
  requiredAssets: string
  title?: string
}

type PlannedOutput = {
  variant: ShopCoverVariant
  format: ShopCoverFormat
  outputName: string
}

function parseArgs(argv: string[]): CliOptions {
  const arg = (name: string): string | undefined => {
    const idx = argv.indexOf(name)
    return idx === -1 ? undefined : argv[idx + 1]
  }

  const source = arg('--source')
  const requirements = arg('--requirements')
  const out = arg('--out')

  if (!source || !requirements || !out) {
    throw new Error(
      'Usage: bun scripts/generate-shop-covers.ts --source <shop-dir> --requirements <csv> --out <covers-dir> [--slugs a,b] [--images-dir <dir>] [--image <file>] [--dry-run]'
    )
  }

  const slugs = arg('--slugs')
  return {
    source: path.resolve(source),
    requirements: path.resolve(requirements),
    out: path.resolve(out),
    slugs: slugs ? new Set(slugs.split(',').map(value => value.trim()).filter(Boolean)) : undefined,
    imagesDir: arg('--images-dir') ? path.resolve(arg('--images-dir')!) : undefined,
    image: arg('--image') ? path.resolve(arg('--image')!) : undefined,
    dryRun: argv.includes('--dry-run'),
  }
}

function parseFrontmatter(content: string): OfferFrontmatter {
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const frontmatter: OfferFrontmatter = {}
  for (const line of match[1].split('\n')) {
    const kv = line.match(/^([A-Za-z][\w-]*):\s*(.*)\s*$/)
    if (!kv) continue
    const key = kv[1]
    let value = kv[2].trim()

    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1)
    if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1)

    if (key === 'title') frontmatter.title = value
  }

  return frontmatter
}

function splitCsvLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
      continue
    }

    if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
      continue
    }

    current += char
  }

  result.push(current)
  return result
}

async function readRequirements(filePath: string): Promise<RequirementRow[]> {
  const content = await fs.readFile(filePath, 'utf8')
  const lines = content.split(/\r?\n/).filter(Boolean)
  if (lines.length < 2) return []

  const headers = splitCsvLine(lines[0]).map(h => h.trim())
  const rows: RequirementRow[] = []

  for (const line of lines.slice(1)) {
    const values = splitCsvLine(line)
    const row: Record<string, string> = {}

    headers.forEach((header, index) => {
      row[header] = (values[index] ?? '').trim()
    })

    if (!row.slug || !row.typology || !row.requiredAssets) continue
    rows.push({
      slug: row.slug,
      typology: row.typology as ShopCoverTypology,
      visibilityPriority: (row.visibilityPriority as RequirementRow['visibilityPriority']) ?? 'public_now',
      requiredAssets: row.requiredAssets,
      title: row.title,
    })
  }

  return rows
}

function toPreset(typology: ShopCoverTypology): ShopCoverPreset {
  if (typology === 'produit-standard') return 'template'
  if (typology === 'ticket-déclaratif') return 'ticket'
  return 'service'
}

function plannedOutputs(requiredAssets: string): PlannedOutput[] {
  const required = new Set(requiredAssets.split('|').map(s => s.trim()).filter(Boolean))
  const outputs: PlannedOutput[] = []

  if (required.has('cover')) {
    outputs.push({ variant: 'cover', format: 'portrait', outputName: 'cover.svg' })
    outputs.push({ variant: 'cover-square', format: 'square', outputName: 'cover-square.svg' })
  }

  if (required.has('gallery_1')) outputs.push({ variant: 'gallery-1', format: 'portrait', outputName: 'gallery-1.svg' })
  if (required.has('gallery_2')) outputs.push({ variant: 'gallery-2', format: 'portrait', outputName: 'gallery-2.svg' })
  if (required.has('hero_declarative')) outputs.push({ variant: 'hero', format: 'hero', outputName: 'hero.svg' })
  if (required.has('calendar_block_visual')) {
    outputs.push({ variant: 'calendar-block', format: 'calendar', outputName: 'calendar-block.svg' })
  }

  return outputs
}

function extToMime(ext: string): string | null {
  const normalized = ext.toLowerCase()
  if (normalized === '.png') return 'image/png'
  if (normalized === '.jpg' || normalized === '.jpeg') return 'image/jpeg'
  if (normalized === '.webp') return 'image/webp'
  return null
}

async function toDataUri(filePath: string): Promise<string | undefined> {
  try {
    const ext = path.extname(filePath)
    const mime = extToMime(ext)
    if (!mime) return undefined
    const buffer = await fs.readFile(filePath)
    return `data:${mime};base64,${buffer.toString('base64')}`
  } catch {
    return undefined
  }
}

async function resolveImageDataUri(params: {
  preset: ShopCoverPreset
  slug: string
  image?: string
  imagesDir?: string
}): Promise<string | undefined> {
  if (params.image) return toDataUri(params.image)

  if (!params.imagesDir) return undefined

  const candidates = ['.png', '.jpg', '.jpeg', '.webp'].map(ext => path.join(params.imagesDir!, `${params.slug}${ext}`))
  for (const candidate of candidates) {
    const data = await toDataUri(candidate)
    if (data) return data
  }

  return undefined
}

async function loadOfferTitle(sourceDir: string, slug: string): Promise<string> {
  const candidates = [path.join(sourceDir, `${slug}.md`), path.join(sourceDir, `${slug}.mdx`)]
  for (const filePath of candidates) {
    try {
      const raw = await fs.readFile(filePath, 'utf8')
      return parseFrontmatter(raw).title ?? slug
    } catch {
      // continue
    }
  }
  return slug
}

function toPathSegment(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9-_]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase()
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  const requirementRows = await readRequirements(options.requirements)

  const targets = requirementRows.filter(row => {
    if (options.slugs && !options.slugs.has(row.slug)) return false
    return row.visibilityPriority === 'public_now' || row.visibilityPriority === 'draft_later'
  })

  if (targets.length === 0) {
    console.log('[shop-covers] no target rows found')
    return
  }

  let generated = 0
  let skipped = 0

  for (const row of targets) {
    const preset = toPreset(row.typology)
    const outputs = plannedOutputs(row.requiredAssets)
    const imageDataUri = await resolveImageDataUri({
      preset,
      slug: row.slug,
      image: options.image,
      imagesDir: options.imagesDir,
    })

    if (preset === 'template' && !imageDataUri) {
      console.warn(`[shop-covers] skip ${row.slug}: preset=template requires --image or --images-dir/<slug>.png|jpg|webp`)
      skipped += outputs.length
      continue
    }

    const title = row.title?.trim() || (await loadOfferTitle(options.source, row.slug))
    const outDir = path.join(options.out, toPathSegment(row.typology), row.slug)

    if (!options.dryRun) {
      await fs.mkdir(outDir, { recursive: true })
    }

    for (const output of outputs) {
      const spec: ShopCoverSpec = {
        slug: row.slug,
        title,
        typology: row.typology,
        preset,
        variant: output.variant,
        format: output.format,
        imageDataUri,
      }

      const svg = renderToStaticMarkup(createElement(ShopCoverSVG, { spec }))
      const outputPath = path.join(outDir, output.outputName)

      if (options.dryRun) {
        console.log(`[shop-covers:dry-run] ${row.slug} -> ${path.relative(process.cwd(), outputPath)}`)
      } else {
        await fs.writeFile(outputPath, `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`, 'utf8')
      }

      generated += 1
    }
  }

  console.log(
    `[shop-covers] generated=${generated} skipped=${skipped} dryRun=${options.dryRun ? 'yes' : 'no'} source=${options.source} requirements=${options.requirements}`,
  )
}

run().catch(error => {
  console.error('[shop-covers] failed', error)
  process.exit(1)
})
