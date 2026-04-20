import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'

type Kind = 'article' | 'offer' | 'event'
type EditorialStatus = 'dev' | 'draft' | 'review' | 'published'
type LifecycleStatus = 'upcoming' | 'past' | 'archived' | 'active'
type LegacyStatus = 'draft' | 'published' | 'archived' | 'upcoming' | 'past'

const ROOT = new URL('../src/content', import.meta.url).pathname
const TARGETS: Array<{ dir: string; kind: Kind }> = [
  { dir: join(ROOT, 'blog'), kind: 'article' },
  { dir: join(ROOT, 'shop'), kind: 'offer' },
  { dir: join(ROOT, 'events'), kind: 'event' },
]

function collectFiles(dir: string): string[] {
  const out: string[] = []
  for (const file of readdirSync(dir)) {
    const full = join(dir, file)
    if (statSync(full).isDirectory()) out.push(...collectFiles(full))
    else if (file.match(/\.(md|mdx)$/) && !file.startsWith('-')) out.push(full)
  }
  return out
}

function toLegacyStatus(value: unknown): LegacyStatus | undefined {
  if (typeof value !== 'string') return undefined
  if (['draft', 'published', 'archived', 'upcoming', 'past'].includes(value)) {
    return value as LegacyStatus
  }
  return undefined
}

function inferEditorialStatus(data: Record<string, any>, status: LegacyStatus | undefined): EditorialStatus {
  if (typeof data.editorialStatus === 'string') return data.editorialStatus as EditorialStatus
  if (status === 'draft') return 'draft'
  if (status === 'published') return 'published'
  if (status === 'upcoming' || status === 'past') return 'published'
  if (status === 'archived') return 'draft'
  return data.draft === true ? 'draft' : 'published'
}

function inferEventLifecycleStatus(data: Record<string, any>, status: LegacyStatus | undefined): LifecycleStatus | undefined {
  if (typeof data.lifecycleStatus === 'string') return data.lifecycleStatus as LifecycleStatus
  if (status === 'upcoming' || status === 'past' || status === 'archived') return status
  if (typeof data.isPast === 'boolean') return data.isPast ? 'past' : 'upcoming'
  if (data.eventDate) {
    const d = new Date(String(data.eventDate))
    if (!Number.isNaN(d.getTime())) return d.getTime() < Date.now() ? 'past' : 'upcoming'
  }
  return undefined
}

function inferOfferLifecycleStatus(data: Record<string, any>, status: LegacyStatus | undefined, editorial: EditorialStatus): LifecycleStatus | undefined {
  if (typeof data.lifecycleStatus === 'string') return data.lifecycleStatus as LifecycleStatus
  if (status === 'archived') return 'archived'
  return editorial === 'published' ? 'active' : undefined
}

function injectFrontmatterFields(content: string, fields: string[]): string {
  const match = content.match(/^---\n([\s\S]*?)\n---\n?/)
  if (!match) return content

  const originalFrontmatter = match[1] ?? ''
  const nextFrontmatter = `${originalFrontmatter.trimEnd()}\n${fields.join('\n')}\n`
  const replacement = `---\n${nextFrontmatter}---\n`
  return content.replace(match[0], replacement)
}

function run() {
  const stats = {
    scanned: 0,
    updated: 0,
    editorialAdded: 0,
    lifecycleAdded: 0,
    byKind: {
      article: 0,
      offer: 0,
      event: 0,
    },
  }

  for (const target of TARGETS) {
    const files = collectFiles(target.dir)
    for (const file of files) {
      const source = readFileSync(file, 'utf8')
      const parsed = matter(source)
      const data = parsed.data as Record<string, any>

      stats.scanned += 1
      stats.byKind[target.kind] += 1

      const linesToAdd: string[] = []
      const status = toLegacyStatus(data.status)

      if (typeof data.editorialStatus !== 'string') {
        const editorialStatus = inferEditorialStatus(data, status)
        linesToAdd.push(`editorialStatus: ${editorialStatus}`)
        stats.editorialAdded += 1
      }

      if (target.kind === 'event' && typeof data.lifecycleStatus !== 'string') {
        const lifecycleStatus = inferEventLifecycleStatus(data, status)
        if (lifecycleStatus) {
          linesToAdd.push(`lifecycleStatus: ${lifecycleStatus}`)
          stats.lifecycleAdded += 1
        }
      }

      if (target.kind === 'offer' && typeof data.lifecycleStatus !== 'string') {
        const editorial = typeof data.editorialStatus === 'string'
          ? (data.editorialStatus as EditorialStatus)
          : inferEditorialStatus(data, status)
        const lifecycleStatus = inferOfferLifecycleStatus(data, status, editorial)
        if (lifecycleStatus) {
          linesToAdd.push(`lifecycleStatus: ${lifecycleStatus}`)
          stats.lifecycleAdded += 1
        }
      }

      if (linesToAdd.length === 0) continue

      const next = injectFrontmatterFields(source, linesToAdd)
      if (next !== source) {
        writeFileSync(file, next, 'utf8')
        stats.updated += 1
      }
    }
  }

  console.log(JSON.stringify(stats, null, 2))
}

run()
