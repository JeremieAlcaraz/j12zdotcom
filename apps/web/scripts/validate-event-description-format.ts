import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const EVENTS_DIR = path.resolve('src/content/events')

function validateBody(body: string): string[] {
  const errors: string[] = []
  const text = body.trim()
  if (!text) {
    errors.push('empty-body')
    return errors
  }

  if (/^##\s+CTA\s*$/m.test(text)) errors.push('cta-heading-forbidden')
  if (/^\s*[-*]\s+##\s+/m.test(text)) errors.push('heading-as-bullet')

  const separators = (text.match(/^---$/gm) || []).length
  if (separators > 1) errors.push('multiple-tail-separators')

  const sectionMatches = [...text.matchAll(/^##\s+(.+)$/gm)]
  const hasSections = sectionMatches.length > 0
  if (!hasSections && text.length > 240) errors.push('long-body-without-sections')

  const lines = text.split('\n')
  let currentSection = ''
  let bulletCount = 0
  for (const line of lines) {
    const heading = line.match(/^##\s+(.+)$/)
    if (heading) {
      if (currentSection && bulletCount > 3) errors.push(`too-many-bullets:${currentSection}:${bulletCount}`)
      currentSection = heading[1]
      bulletCount = 0
      continue
    }

    if (/^---$/.test(line)) {
      if (currentSection && bulletCount > 3) errors.push(`too-many-bullets:${currentSection}:${bulletCount}`)
      currentSection = ''
      bulletCount = 0
      continue
    }

    if (/^\s*-\s+/.test(line)) bulletCount++
  }
  if (currentSection && bulletCount > 3) errors.push(`too-many-bullets:${currentSection}:${bulletCount}`)

  const parts = text.split(/^---$/m)
  if (parts.length > 1) {
    const tail = parts.slice(1).join('\n---\n').trim()
    const paras = tail.split(/\n\n+/).filter(Boolean)
    if (paras.length > 3) errors.push(`tail-too-many-paragraphs:${paras.length}`)
    if (paras.some(p => p.split('\n').filter(Boolean).length > 3)) errors.push('tail-paragraph-too-long')
  }

  return errors
}

function main() {
  const files = fs.readdirSync(EVENTS_DIR).filter(f => f.endsWith('.md')).sort()
  const failures: Array<{ file: string; errors: string[] }> = []

  for (const file of files) {
    const full = path.join(EVENTS_DIR, file)
    const parsed = matter(fs.readFileSync(full, 'utf8'))
    const errors = validateBody(parsed.content)
    if (errors.length > 0) failures.push({ file, errors })
  }

  if (failures.length > 0) {
    console.error('❌ Format violations found:')
    for (const f of failures) console.error(`- ${f.file}: ${f.errors.join(', ')}`)
    process.exit(1)
  }

  console.log(`✅ All ${files.length} event descriptions match format rules.`)
}

main()
