import './assert-covers-generator.mjs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { CoverSVG } from '../src/components/svg/CoverSVG'
import type { CoverFormat } from '../src/components/svg/CoverSVG'
import type { Event, MascotPosture } from '../src/types/event'

type Frontmatter = {
  title?: string
  date?: string
  time?: string
  location?: string
  eventDate?: string
  excerpt?: string
  canonicalFormat?: string
  mode?: string
  mascotPosture?: MascotPosture
}

type CliOptions = {
  source: string
  out: string
  formats: CoverFormat[]
  slugs?: string[]
}

const MONTHS = ['JAN', 'FEV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOU', 'SEP', 'OCT', 'NOV', 'DEC'] as const
const MASCOTS: MascotPosture[] = ['pointing', 'waving', 'neutral']

const MONTH_TOKEN_MAP: Record<string, number> = {
  jan: 0,
  janv: 0,
  january: 0,
  fev: 1,
  fevr: 1,
  feb: 1,
  february: 1,
  mar: 2,
  mars: 2,
  apr: 3,
  avr: 3,
  april: 3,
  mai: 4,
  may: 4,
  jun: 5,
  juin: 5,
  jul: 6,
  july: 6,
  aou: 7,
  aout: 7,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  october: 9,
  oct: 9,
  nov: 10,
  november: 10,
  dec: 11,
  decembre: 11,
  december: 11,
}

const WEEKDAY_TOKEN_MAP: Record<string, string> = {
  lun: 'Lundi',
  lundi: 'Lundi',
  mar: 'Mardi',
  mardi: 'Mardi',
  mer: 'Mercredi',
  mercredi: 'Mercredi',
  jeu: 'Jeudi',
  jeudi: 'Jeudi',
  ven: 'Vendredi',
  vendredi: 'Vendredi',
  sam: 'Samedi',
  samedi: 'Samedi',
  dim: 'Dimanche',
  dimanche: 'Dimanche',
}

function parseArgs(argv: string[]): CliOptions {
  const sourceIdx = argv.indexOf('--source')
  const outIdx = argv.indexOf('--out')
  const formatsIdx = argv.indexOf('--formats')
  const slugsIdx = argv.indexOf('--slugs')

  if (sourceIdx === -1 || outIdx === -1 || !argv[sourceIdx + 1] || !argv[outIdx + 1]) {
    throw new Error('Usage: bun scripts/generate-covers.ts --source <events-dir> --out <output-dir>')
  }

  const requestedFormats = formatsIdx !== -1 && argv[formatsIdx + 1]
    ? argv[formatsIdx + 1].split(',').map(value => value.trim()).filter(Boolean)
    : ['og']
  const formats = requestedFormats.filter((value): value is CoverFormat => value === 'og' || value === 'card')

  if (formats.length === 0) {
    throw new Error('Invalid --formats value. Allowed: og,card (example: --formats og,card)')
  }

  const slugs =
    slugsIdx !== -1 && argv[slugsIdx + 1]
      ? argv[slugsIdx + 1]
          .split(',')
          .map((value) => value.trim())
          .filter(Boolean)
      : undefined

  return {
    source: path.resolve(argv[sourceIdx + 1]),
    out: path.resolve(argv[outIdx + 1]),
    formats,
    slugs,
  }
}

function normalizeToken(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\./g, '')
    .trim()
}

function toTitleCase(value: string): string {
  return value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join(' ')
}

function decodeUnicodeEscapes(value: string): string {
  const decodeU4 = (hex: string, fallback: string): string => {
    const codePoint = Number.parseInt(hex, 16)
    return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : fallback
  }

  return value
    .replace(/\\\\([Uu][0-9A-Fa-f]{4,8})/g, '\\$1')
    .replace(/\\U([0-9A-Fa-f]{8})/g, (match, hex) => {
      const codePoint = Number.parseInt(hex, 16)
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : match
    })
    .replace(/\\u([0-9A-Fa-f]{4})\\u([0-9A-Fa-f]{4})/g, (match, hiHex, loHex) => {
      const hi = Number.parseInt(hiHex, 16)
      const lo = Number.parseInt(loHex, 16)
      const isSurrogatePair = hi >= 0xd800 && hi <= 0xdbff && lo >= 0xdc00 && lo <= 0xdfff
      if (!isSurrogatePair) return match
      const codePoint = 0x10000 + ((hi - 0xd800) << 10) + (lo - 0xdc00)
      return String.fromCodePoint(codePoint)
    })
    .replace(/\\u([0-9A-Fa-f]{4})/g, (match, hex) => decodeU4(hex, match))
}

function parseFrontmatter(content: string): Frontmatter {
  const match = content.match(/^---\n([\s\S]*?)\n---/)
  if (!match) return {}

  const lines = match[1].split('\n')
  const out: Frontmatter = {}

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i]
    if (!rawLine || /^\s/.test(rawLine)) continue

    const kv = rawLine.match(/^([A-Za-z][\w-]*):\s*(.*)\s*$/)
    if (!kv) continue

    const key = kv[1] as keyof Frontmatter
    let value = kv[2].trim()

    if (value === '>- ' || value === '|- ' || value === '>' || value === '>-' || value === '|' || value === '|-') {
      const blockLines: string[] = []
      while (i + 1 < lines.length && /^\s+/.test(lines[i + 1])) {
        i += 1
        blockLines.push(lines[i].replace(/^\s+/, ''))
      }
      const folded = value.startsWith('>')
      value = folded ? blockLines.join(' ').replace(/\s+/g, ' ').trim() : blockLines.join('\n').trim()
    }

    if (value.startsWith('"') && value.endsWith('"')) {
      const inner = value.slice(1, -1)
      const normalizedEscapes = decodeUnicodeEscapes(inner).replace(/\\"/g, '"')
      value = normalizedEscapes
    } else if (value.startsWith("'") && value.endsWith("'")) {
      value = decodeUnicodeEscapes(value.slice(1, -1))
    } else {
      value = decodeUnicodeEscapes(value)
    }

    ;(out as Record<string, string>)[key] = value
  }

  return out
}

function extractDateFromIso(eventDate?: string): { day: string; month: string; weekday: string } | undefined {
  if (!eventDate) return undefined
  const match = eventDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return undefined

  const year = Number.parseInt(match[1], 10)
  const monthIndex = Number.parseInt(match[2], 10) - 1
  const dayNum = Number.parseInt(match[3], 10)
  if (monthIndex < 0 || monthIndex > 11 || dayNum < 1 || dayNum > 31) return undefined

  const safeDate = new Date(Date.UTC(year, monthIndex, dayNum, 12, 0, 0))
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(safeDate)

  return {
    day: String(dayNum),
    month: MONTHS[monthIndex],
    weekday: weekday.charAt(0).toUpperCase() + weekday.slice(1),
  }
}

function extractDateFromLabel(dateLabel?: string): { day?: string; month?: string; weekday?: string } {
  if (!dateLabel) return {}
  const clean = dateLabel.replace('·', ' ').replace(',', ' ').trim()
  const parts = clean.split(/\s+/)

  const dayMatch = clean.match(/\b(\d{1,2})\b/)
  const day = dayMatch ? String(Number.parseInt(dayMatch[1], 10)) : undefined

  let month: string | undefined
  for (const token of parts) {
    const key = normalizeToken(token)
    if (key in MONTH_TOKEN_MAP) {
      month = MONTHS[MONTH_TOKEN_MAP[key]]
      break
    }
  }

  const firstToken = parts[0] ? normalizeToken(parts[0]) : ''
  const weekday = WEEKDAY_TOKEN_MAP[firstToken]

  return { day, month, weekday }
}

function extractStartTime(time?: string, dateLabel?: string): string | undefined {
  for (const value of [time, dateLabel]) {
    if (!value) continue
    const match = value.match(/\b(\d{1,2})h(\d{2})?\b/i)
    if (match) return `${match[1]}h${match[2] ?? '00'}`
  }
  return undefined
}

function modeToFormat(mode?: string): string | undefined {
  if (!mode) return undefined
  const normalized = normalizeToken(mode)
  if (normalized === 'presentiel') return 'Présentiel'
  if (normalized === 'en-ligne' || normalized === 'en ligne' || normalized === 'online') return 'Online'
  if (normalized === 'hybride') return 'Hybride'
  return toTitleCase(mode)
}

function deterministicMascotPosture(slug: string): MascotPosture {
  let hash = 0
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0
  }
  return MASCOTS[hash % MASCOTS.length]
}

function toCoverEvent(slug: string, frontmatter: Frontmatter): Event {
  const fromIso = extractDateFromIso(frontmatter.eventDate)
  const fromDateLabel = extractDateFromLabel(frontmatter.date)

  return {
    title: frontmatter.title ?? slug,
    type: frontmatter.canonicalFormat ? toTitleCase(frontmatter.canonicalFormat) : 'Événement',
    meta: {
      day: fromIso?.day ?? fromDateLabel.day ?? '1',
      month: fromIso?.month ?? fromDateLabel.month ?? 'JAN',
      weekday: fromIso?.weekday ?? fromDateLabel.weekday,
      location: frontmatter.location,
      time: extractStartTime(frontmatter.time, frontmatter.date),
      format: modeToFormat(frontmatter.mode),
      layout: 'inline',
    },
    mascot: {
      posture: frontmatter.mascotPosture ?? deterministicMascotPosture(slug),
    },
  }
}

async function collectMarkdownFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true })
  const files: string[] = []

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(fullPath)))
      continue
    }

    if (entry.isFile() && /\.(md|mdx)$/i.test(entry.name)) {
      files.push(fullPath)
    }
  }

  return files
}

async function run(): Promise<void> {
  const options = parseArgs(process.argv.slice(2))
  const markdownFiles = await collectMarkdownFiles(options.source)
  const requestedSlugs = options.slugs ? new Set(options.slugs) : undefined

  await fs.mkdir(options.out, { recursive: true })

  let generated = 0

  for (const filePath of markdownFiles) {
    const slug = path.basename(filePath).replace(/\.(md|mdx)$/i, '')
    if (requestedSlugs && !requestedSlugs.has(slug)) continue

    const raw = await fs.readFile(filePath, 'utf8')
    const frontmatter = parseFrontmatter(raw)
    const event = toCoverEvent(slug, frontmatter)

    for (const format of options.formats) {
      const svg = renderToStaticMarkup(createElement(CoverSVG, { event, format }))
      const outName = format === 'og' ? `${slug}.svg` : `${slug}.4x3.svg`
      const outPath = path.join(options.out, outName)
      await fs.writeFile(outPath, `<?xml version="1.0" encoding="UTF-8"?>\n${svg}\n`, 'utf8')
      generated += 1
    }
  }

  console.log(`[covers:generate] generated=${generated} formats=${options.formats.join(',')} source=${options.source} out=${options.out}`)
}

run().catch(error => {
  console.error('[covers:generate] failed', error)
  process.exit(1)
})
