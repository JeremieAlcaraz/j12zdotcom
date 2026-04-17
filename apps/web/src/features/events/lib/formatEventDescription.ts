import { z } from 'zod'

export type FormatResult = {
  formatted: string
  meta: {
    detectedSections: string[]
    warnings: string[]
    changed: boolean
  }
}

type SectionKey = 'intro' | 'learn' | 'forWho' | 'program' | 'prerequisites' | 'practical' | 'cta'

const SECTION_TITLES: Record<Exclude<SectionKey, 'intro'>, string> = {
  learn: 'Ce que tu vas apprendre',
  forWho: 'Pour qui',
  program: 'Programme',
  prerequisites: 'Prérequis',
  practical: 'Infos pratiques',
  cta: 'CTA',
}

const INFO_LABELS = new Set([
  'date',
  'heure',
  'durée',
  'duree',
  'lieu',
  'format',
  'niveau',
  'prérequis',
  'prerequis',
  'prix',
  'quand',
  'où',
  'ou',
])

function normalizeInput(raw: string): string {
  return raw
    .replace(/[\u200B-\u200D\uFEFF]/g, '') // zero-width chars
    .replace(/\u00A0/g, ' ') // nbsp
    .replace(/\r\n?/g, '\n')
    .replace(/\t/g, ' ')
    .trim()
}

function sanitizeForDetection(line: string): string {
  return line
    .replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '')
    .replace(/^[^\p{L}\p{N}]+/u, '') // emojis/symbols prefix
    .replace(/\s+/g, ' ')
    .trim()
}

function stripListMarker(line: string): string {
  return line.replace(/^\s*(?:[-*•]|\d+[\.)])\s+/, '').trim()
}

function classifyLine(line: string): Exclude<SectionKey, 'intro'> | null {
  const clean = sanitizeForDetection(line)
  const lower = clean.toLowerCase()

  if (/^cta\s*:?$/.test(lower) || /(^|\b)(réserve|reserve|inscription|inscris|rejoindre|join|ticket|repartez|repars avec)(\b|:)/i.test(lower)) {
    return 'cta'
  }

  if (/^(pré-?requis|prerequis)( pour participer)?\s*:?$/.test(lower)) {
    return 'prerequisites'
  }

  if (
    /^infos? pratiques\s*:?$/.test(lower) ||
    /^(date|heure|durée|duree|lieu|format|niveau|prix|quand|où|ou)\s*:?/i.test(clean)
  ) {
    return 'practical'
  }

  if (/^programme\s*:?$/.test(lower) || /(^|\b)(programme|agenda|au programme|déroulé|deroule|à quoi s'attendre|a quoi s'attendre)(\b|:)/i.test(lower)) {
    return 'program'
  }

  if (/^pour qui\s*:?$/.test(lower) || /(^|\b)(pour qui|public|niveau|à qui s'adresse|a qui s'adresse)(\b|:)/i.test(lower)) {
    return 'forWho'
  }

  if (/^(ce que tu vas apprendre|objectifs?)\s*:?$/.test(lower) || /(^|\b)(objectif|objectifs|tu vas apprendre|vous allez apprendre|ce que tu vas apprendre)(\b|:)/i.test(lower)) {
    return 'learn'
  }

  return null
}

function normalizeInfoLine(line: string): string {
  const noMarker = stripListMarker(line).trim()

  // Already bold label: **Date** : ...
  const alreadyBold = noMarker.match(/^\*\*([A-Za-zÀ-ÿ\s']{2,25})\*\*\s*:\s*(.+)$/)
  if (alreadyBold) {
    const label = alreadyBold[1].trim().toLowerCase()
    if (INFO_LABELS.has(label)) return noMarker
  }

  const clean = sanitizeForDetection(noMarker)
  const match = clean.match(/^([A-Za-zÀ-ÿ\s']{2,25})\s*:\s*(.+)$/)
  if (!match) return clean

  const label = match[1].trim()
  const value = match[2].trim()
  const normalizedLabel = label.toLowerCase()

  if (!INFO_LABELS.has(normalizedLabel)) return clean
  const pretty = label.charAt(0).toUpperCase() + label.slice(1)
  return `**${pretty}** : ${value}`
}

function dedupeBlankLines(text: string): string {
  return text.replace(/\n{3,}/g, '\n\n').trim()
}

function toMaxThreeItems(items: string[]): string[] {
  const clean = items.map(i => i.trim()).filter(Boolean)
  if (clean.length <= 3) return clean
  return [clean[0], clean[1], clean.slice(2).join(' · ')]
}

function splitIntoSentences(text: string): string[] {
  return text
    .split(/(?<=[.!?])\s+/)
    .map(s => s.trim())
    .filter(Boolean)
}

function fitParagraphLines(lines: string[]): string {
  const clean = lines.map(l => l.trim()).filter(Boolean)
  if (clean.length <= 3) return clean.join('\n')
  return [clean[0], clean[1], clean.slice(2).join(' · ')].join('\n')
}

function formatTailBlock(items: string[]): string {
  const clean = items
    .map(i => i.trim())
    .filter(Boolean)
    .filter(i => i !== '---')
  if (clean.length === 0) return ''

  let groups: string[][]
  if (clean.length <= 3) {
    groups = clean.map(item => [item])
  } else if (clean.length <= 5) {
    groups = [clean.slice(0, 2), clean.slice(2)]
  } else {
    groups = [clean.slice(0, 2), clean.slice(2, 4), clean.slice(4)]
  }

  return groups.slice(0, 3).map(fitParagraphLines).join('\n\n')
}

const OutputSchema = z.object({
  intro: z.string(),
  sections: z.array(z.object({
    title: z.enum(['Ce que tu vas apprendre', 'Pour qui', 'Programme', 'Prérequis', 'Infos pratiques']),
    bullets: z.array(z.string().min(1)).min(1).max(3),
  })),
  tail: z.array(z.string().min(1)).max(3),
})

export function formatEventDescription(rawDescription: string): FormatResult {
  const warnings: string[] = []
  const raw = normalizeInput(rawDescription)

  if (!raw) {
    warnings.push('empty-input')
    return {
      formatted: '',
      meta: { detectedSections: [], warnings, changed: false },
    }
  }

  const buckets: Record<SectionKey, string[]> = {
    intro: [],
    learn: [],
    forWho: [],
    program: [],
    prerequisites: [],
    practical: [],
    cta: [],
  }

  let activeSection: SectionKey = 'intro'

  const lines = raw.split('\n').map(l => l.trim()).filter(Boolean)

  for (const originalLine of lines) {
    const line = originalLine

    const markdownHeading = line.match(/^#{1,6}\s+(.+)$/)
    if (markdownHeading) {
      const mapped = classifyLine(markdownHeading[1])
      if (mapped) {
        activeSection = mapped
        continue
      }
    }

    const mapped = classifyLine(line)
    if (mapped) {
      activeSection = mapped

      // Keep mapped lines as content when they also carry payload after ':'
      // e.g. "Objectif: ...", "Pour qui: ...", "Date: ..."
      const colonIndex = line.indexOf(':')
      const hasPayload = colonIndex > -1 && colonIndex < line.length - 1

      if (mapped === 'practical' || mapped === 'prerequisites') {
        if (hasPayload) buckets[mapped].push(line)
      } else if (mapped === 'cta') {
        if (hasPayload || !/^\s*cta\s*:?\s*$/i.test(line)) buckets[mapped].push(line)
      } else if (hasPayload) {
        buckets[mapped].push(line.slice(colonIndex + 1).trim())
      }
      continue
    }

    buckets[activeSection].push(line)
  }

  const parts: string[] = []

  const orderedSections: Array<Exclude<SectionKey, 'intro'>> = [
    'learn',
    'forWho',
    'program',
    'prerequisites',
    'practical',
    'cta',
  ]

  const detectedSections: string[] = []

  type OutSection = { title: 'Ce que tu vas apprendre' | 'Pour qui' | 'Programme' | 'Prérequis' | 'Infos pratiques'; bullets: string[] }
  const outSections: OutSection[] = []
  let tail: string[] = []

  for (const key of orderedSections) {
    const rawItems = buckets[key]
      .map(item => (key === 'practical' ? normalizeInfoLine(item) : stripListMarker(item)))
      .map(item => item.trim())
      .filter(Boolean)

    if (rawItems.length === 0) continue

    if (key === 'cta') {
      detectedSections.push(SECTION_TITLES[key])
      tail = toMaxThreeItems(rawItems)
    } else {
      const title = SECTION_TITLES[key] as OutSection['title']
      const bullets = toMaxThreeItems(rawItems)
      detectedSections.push(title)
      outSections.push({ title, bullets })
    }
  }

  // If content is long and no section detected, force a readable structure.
  const introText = buckets.intro.join('\n').trim()
  let finalIntro = introText
  if (outSections.length === 0 && finalIntro.length > 240) {
    const sentences = splitIntoSentences(finalIntro)
    if (sentences.length > 1) {
      finalIntro = sentences[0]
      outSections.push({ title: 'Programme', bullets: toMaxThreeItems(sentences.slice(1)) })
      detectedSections.push('Programme')
      warnings.push('forced-structure-from-long-intro')
    }
  }

  const output = OutputSchema.parse({
    intro: finalIntro,
    sections: outSections,
    tail: tail,
  })

  if (output.intro) parts.push(output.intro)

  for (const section of output.sections) {
    parts.push(`## ${section.title}`)
    parts.push(section.bullets.map(item => `- ${item}`).join('\n'))
  }

  if (output.tail.length > 0) {
    parts.push('---')
    parts.push(formatTailBlock(output.tail))
  }

  const formatted = dedupeBlankLines(parts.join('\n\n'))

  return {
    formatted,
    meta: {
      detectedSections,
      warnings,
      changed: formatted !== raw,
    },
  }
}
