import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { formatEventDescription } from '../src/features/events/lib/formatEventDescription'

const EVENTS_DIR = path.resolve('src/content/events')

function main() {
  const files = fs.readdirSync(EVENTS_DIR).filter(f => f.endsWith('.md')).sort()

  const results: Array<{ file: string; changed: boolean; sections: string[] }> = []

  for (const file of files) {
    const fullPath = path.join(EVENTS_DIR, file)
    const raw = fs.readFileSync(fullPath, 'utf8')
    const parsed = matter(raw)

    const formatted = formatEventDescription(parsed.content)
    const nextContent = matter.stringify(formatted.formatted + '\n', parsed.data)

    if (nextContent !== raw) {
      fs.writeFileSync(fullPath, nextContent)
    }

    results.push({
      file,
      changed: nextContent !== raw,
      sections: formatted.meta.detectedSections,
    })
  }

  const changedCount = results.filter(r => r.changed).length
  console.log(`Processed: ${results.length} files`)
  console.log(`Changed: ${changedCount} files`)
  console.log(JSON.stringify(results, null, 2))
}

main()
