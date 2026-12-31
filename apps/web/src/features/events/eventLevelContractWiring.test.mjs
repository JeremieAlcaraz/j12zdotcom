import { readFile } from 'node:fs/promises'
import { describe, expect, test } from 'bun:test'

const syncScriptPath = new URL('../../../scripts/sync-j12z-content-export.ts', import.meta.url)
const collectionSchemaPath = new URL('../../content/collections/events.ts', import.meta.url)
const eventPagePath = new URL('../../pages/events/[slug].astro', import.meta.url)
const eventDetailPath = new URL('./ui/EventDetailView.tsx', import.meta.url)
const ticketPath = new URL('./ui/EventTicket.tsx', import.meta.url)
const featuredEventPath = new URL('./ui/TheEventFeaturedSection.tsx', import.meta.url)

const read = url => readFile(url, 'utf8')

describe('event level contract wiring', () => {
  test('preserves canonical metadata through sync and Astro validation', async () => {
    const [syncSource, schemaSource] = await Promise.all([
      read(syncScriptPath),
      read(collectionSchemaPath),
    ])

    expect(syncSource).toContain('level: record.level')
    expect(syncSource).toContain('prerequisites: record.prerequisites')
    expect(schemaSource).toContain('level: z.enum(EVENT_LEVELS).optional()')
    expect(schemaSource).toContain('prerequisites: eventPrerequisitesSchema.optional()')
  })

  test('forwards metadata to the detail view and covers the featured event', async () => {
    const [pageSource, detailSource, ticketSource, featuredSource] = await Promise.all([
      read(eventPagePath),
      read(eventDetailPath),
      read(ticketPath),
      read(featuredEventPath),
    ])

    expect(pageSource).toContain('...data')
    expect(ticketSource).toContain('<EventLevelBadge')
    expect(detailSource).toContain('<EventPrerequisitesSection')
    expect(featuredSource).toContain('<EventLevelBadge')
    expect(featuredSource).toContain('Outil payant requis')
  })
})
