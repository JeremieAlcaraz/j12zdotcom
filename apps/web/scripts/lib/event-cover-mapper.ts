export type MascotPosture = 'pointing' | 'waving' | 'neutral'

export type AstroEventFrontmatter = {
  title: string
  date: string
  time?: string
  location?: string
  eventDate?: string
  excerpt?: string
  canonicalFormat?: string
  mode?: string
  mascotPosture?: MascotPosture
}

export type CoverEventMeta = {
  day: string
  month: string
  weekday?: string
  time?: string
  location?: string
  format?: string
}

export type CoverEventPayload = {
  slug: string
  title: string
  subtitle?: string
  type: string
  meta: CoverEventMeta
  mascot: { posture: MascotPosture }
}

const MASCOT_POSTURES: MascotPosture[] = ['pointing', 'waving', 'neutral']
const MONTHS = ['JAN', 'FEV', 'MAR', 'AVR', 'MAI', 'JUN', 'JUL', 'AOU', 'SEP', 'OCT', 'NOV', 'DEC'] as const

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
  september: 8,
  oct: 9,
  october: 9,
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

function parseIsoDateParts(eventDate?: string): { day: string; month: string; weekday: string } | undefined {
  if (!eventDate) return undefined
  const match = eventDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return undefined

  const year = Number.parseInt(match[1], 10)
  const monthIndex = Number.parseInt(match[2], 10) - 1
  const dayNum = Number.parseInt(match[3], 10)
  if (monthIndex < 0 || monthIndex > 11 || dayNum < 1 || dayNum > 31) return undefined

  const safeDate = new Date(Date.UTC(year, monthIndex, dayNum, 12, 0, 0))
  const weekday = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(safeDate)
  const weekdayFr = weekday.charAt(0).toUpperCase() + weekday.slice(1)

  return {
    day: String(dayNum),
    month: MONTHS[monthIndex],
    weekday: weekdayFr,
  }
}

function parseDateLabel(dateLabel: string): { day?: string; month?: string; weekday?: string } {
  const clean = dateLabel.replace('·', ' ').replace(',', ' ').trim()
  const parts = clean.split(/\s+/)

  const dayMatch = clean.match(/\b(\d{1,2})\b/)
  const day = dayMatch ? String(Number.parseInt(dayMatch[1], 10)) : undefined

  let month: string | undefined
  for (const token of parts) {
    const normalized = normalizeToken(token)
    if (normalized in MONTH_TOKEN_MAP) {
      month = MONTHS[MONTH_TOKEN_MAP[normalized]]
      break
    }
  }

  let weekday: string | undefined
  if (parts.length > 0) {
    const normalized = normalizeToken(parts[0])
    weekday = WEEKDAY_TOKEN_MAP[normalized]
  }

  return { day, month, weekday }
}

function extractStartTime(time?: string, dateLabel?: string): string | undefined {
  const source = [time, dateLabel].filter(Boolean)
  for (const value of source) {
    const match = String(value).match(/\b(\d{1,2}h\d{2})\b/i)
    if (match) return match[1]
  }
  return undefined
}

function modeToFormat(mode?: string): string | undefined {
  if (!mode) return undefined
  const normalized = normalizeToken(mode)
  if (normalized === 'en-ligne' || normalized === 'en ligne' || normalized === 'online') return 'Online'
  if (normalized === 'presentiel') return 'Présentiel'
  if (normalized === 'hybride') return 'Hybride'
  return toTitleCase(mode)
}

function deterministicMascotPosture(slug: string): MascotPosture {
  let hash = 0
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0
  }
  return MASCOT_POSTURES[hash % MASCOT_POSTURES.length]
}

export function mapEventToCoverPayload(slug: string, data: AstroEventFrontmatter): CoverEventPayload {
  const isoParts = parseIsoDateParts(data.eventDate)
  const labelParts = parseDateLabel(data.date)

  const day = isoParts?.day ?? labelParts.day ?? '1'
  const month = isoParts?.month ?? labelParts.month ?? 'JAN'
  const weekday = isoParts?.weekday ?? labelParts.weekday

  const payload: CoverEventPayload = {
    slug,
    title: data.title,
    subtitle: data.excerpt,
    type: data.canonicalFormat ? toTitleCase(data.canonicalFormat) : 'Événement',
    meta: {
      day,
      month,
      weekday,
      time: extractStartTime(data.time, data.date),
      location: data.location,
      format: modeToFormat(data.mode),
    },
    mascot: {
      posture: data.mascotPosture ?? deterministicMascotPosture(slug),
    },
  }

  return payload
}

function assertEqual(actual: unknown, expected: unknown, label: string): void {
  if (actual !== expected) {
    throw new Error(`[self-test] ${label} expected=${String(expected)} actual=${String(actual)}`)
  }
}

function runSelfTest(): void {
  const sample: AstroEventFrontmatter = {
    title: 'Workshop CRM Notion',
    date: 'Sam 15 Mar · 18h30',
    time: '18h30 à 20h30 CET',
    location: 'Montpellier',
    eventDate: '2026-03-15T18:30:00+01:00',
    excerpt: 'Atelier pratique debutant',
    canonicalFormat: 'atelier',
    mode: 'presentiel',
  }

  const mapped = mapEventToCoverPayload('atelier-crm-notion-montpellier', sample)
  assertEqual(mapped.meta.day, '15', 'day')
  assertEqual(mapped.meta.month, 'MAR', 'month')
  assertEqual(mapped.meta.weekday, 'Dimanche', 'weekday')
  assertEqual(mapped.meta.time, '18h30', 'time')
  assertEqual(mapped.meta.format, 'Présentiel', 'format')
  assertEqual(mapped.type, 'Atelier', 'type')
  assertEqual(mapped.mascot.posture, deterministicMascotPosture('atelier-crm-notion-montpellier'), 'deterministic mascot')

  console.log('[event-cover-mapper] self-test passed')
}

if (process.argv.includes('--self-test')) {
  runSelfTest()
}
