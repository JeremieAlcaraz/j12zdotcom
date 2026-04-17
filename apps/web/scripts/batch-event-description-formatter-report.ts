import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { formatEventDescription } from '../src/features/events/lib/formatEventDescription'

const EVENTS_DIR = path.resolve('src/content/events')
const REPORT_PATH = path.resolve('../../_logs/event-description-batch-report-10.md')

const INFO_LABELS = ['date', 'heure', 'durée', 'duree', 'lieu', 'prix', 'format', 'niveau', 'prérequis', 'prerequis']

function extractInfoLabels(raw: string): string[] {
  const lower = raw.toLowerCase()
  const found = INFO_LABELS.filter(label => new RegExp(`(^|\\n|\\s)${label}\\s*:`, 'i').test(lower))
  return Array.from(new Set(found))
}

function hasLabelInFormatted(formatted: string, label: string): boolean {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`(\\*\\*)?${escaped}(\\*\\*)?\\s*:`, 'i').test(formatted)
}

function main() {
  const files = fs
    .readdirSync(EVENTS_DIR)
    .filter(f => f.endsWith('.md'))
    .sort()

  const sample = files.filter(f => f !== 'atelier-notion-gerer-efficacement-ses-projets-2024-10-22.md').slice(0, 10)

  const rows: Array<{
    file: string
    changed: boolean
    sections: string[]
    missingLabels: string[]
    beforeLen: number
    afterLen: number
    warnings: string[]
  }> = []

  for (const file of sample) {
    const fullPath = path.join(EVENTS_DIR, file)
    const rawFile = fs.readFileSync(fullPath, 'utf8')
    const parsed = matter(rawFile)
    const rawBody = parsed.content

    const result = formatEventDescription(rawBody)
    const labels = extractInfoLabels(rawBody)
    const missingLabels = labels.filter(label => !hasLabelInFormatted(result.formatted, label))

    rows.push({
      file,
      changed: result.meta.changed,
      sections: result.meta.detectedSections,
      missingLabels,
      beforeLen: rawBody.length,
      afterLen: result.formatted.length,
      warnings: result.meta.warnings,
    })
  }

  const changedCount = rows.filter(r => r.changed).length
  const missingCount = rows.filter(r => r.missingLabels.length > 0).length
  const warningCount = rows.filter(r => r.warnings.length > 0).length

  const reportLines: string[] = []
  reportLines.push('# Batch report — Event description formatter (10 events)')
  reportLines.push('')
  reportLines.push(`- Generated at: ${new Date().toISOString()}`)
  reportLines.push(`- Sample size: ${rows.length}`)
  reportLines.push(`- Changed: ${changedCount}/${rows.length}`)
  reportLines.push(`- Missing business labels: ${missingCount}/${rows.length}`)
  reportLines.push(`- Warnings: ${warningCount}/${rows.length}`)
  reportLines.push('')
  reportLines.push('| File | Changed | Sections detected | Missing labels | Warnings | Δ length |')
  reportLines.push('|---|---:|---|---|---|---:|')

  for (const row of rows) {
    const delta = row.afterLen - row.beforeLen
    reportLines.push(
      `| ${row.file} | ${row.changed ? '✅' : '—'} | ${row.sections.join(', ') || '—'} | ${row.missingLabels.join(', ') || '—'} | ${row.warnings.join(', ') || '—'} | ${delta >= 0 ? '+' : ''}${delta} |`
    )
  }

  reportLines.push('')
  reportLines.push('## Next step')
  reportLines.push('- If this report is validated, apply formatter on these 10 files and produce before/after snapshots.')

  fs.writeFileSync(REPORT_PATH, reportLines.join('\n'))
  console.log(`✅ Report written: ${REPORT_PATH}`)
}

main()
