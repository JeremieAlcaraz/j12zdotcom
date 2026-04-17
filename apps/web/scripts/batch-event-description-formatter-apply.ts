import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { formatEventDescription } from '../src/features/events/lib/formatEventDescription'

const EVENTS_DIR = path.resolve('src/content/events')

const TARGET_FILES = [
  'atelier-automatisation-ia-automatise-la-creation-de-reels.md',
  'atelier-crm-notion-montpellier.md',
  'atelier-mini-crm.md',
  'atelier-notion-gerer-efficacement-ses-projets-2024-10-01.md',
  'atelier-notion-gerer-efficacement-ses-projets-2024-11.md',
  'atelier-notion-gerer-efficacement-ses-projets-2024-12.md',
  'atelier-notion-gerer-efficacement-ses-projets-lorsqu-on-est.md',
  'atelier-notion-structurer-son-emploi-du-temps-2024-10.md',
  'atelier-notion-structurer-son-emploi-du-temps-2024-11.md',
  'atelier-notion-structurer-son-emploi-du-temps-2025-01.md',
]

function main() {
  const results: Array<{ file: string; changed: boolean; sections: string[] }> = []

  for (const file of TARGET_FILES) {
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

  console.log(JSON.stringify(results, null, 2))
}

main()
