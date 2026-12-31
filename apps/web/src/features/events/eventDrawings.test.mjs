import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'bun:test'
import { EVENT_DRAWINGS } from './model/event-drawings'

const publicDir = fileURLToPath(new URL('../../../public', import.meta.url))
const eventsDir = fileURLToPath(new URL('../../content/generated/j12z-content/prod/events', import.meta.url))

const field = (source, name) => source.match(new RegExp(`^${name}:\\s*["']?([^"'\\n]+)`, 'm'))?.[1].trim()

function readEvents() {
  return readdirSync(eventsDir)
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const source = readFileSync(`${eventsDir}/${file}`, 'utf8')
      return {
        slug: file.slice(0, -3),
        editorialStatus: field(source, 'editorialStatus'),
        lifecycleStatus: field(source, 'lifecycleStatus'),
        eventDate: field(source, 'eventDate'),
      }
    })
}

/** Ce qui manque aux événements publiés à venir, en phrases prêtes à lire. */
function missingDrawings(events, { drawings, exists, now }) {
  return events
    .filter(
      event =>
        event.editorialStatus === 'published' &&
        !['past', 'archived'].includes(event.lifecycleStatus) &&
        !(new Date(event.eventDate).getTime() < now.getTime())
    )
    .flatMap(({ slug }) => {
      const files = ['svg', '4x3.svg', 'og.jpg'].map(ext => `/covers/events/${slug}.${ext}`)
      if (drawings[slug]) files.push(drawings[slug].src)
      return [
        ...(drawings[slug] ? [] : [`${slug} : ajoute son dessin à EVENT_DRAWINGS (model/event-drawings.ts)`]),
        ...files.filter(file => !exists(file)).map(file => `${slug} : ajoute le fichier apps/web/public${file}`),
      ]
    })
}

describe('dessins des événements', () => {
  it('chaque événement publié à venir a son dessin et ses 3 images', () => {
    const events = readEvents()
    expect(events.length).toBeGreaterThan(0)
    expect(
      missingDrawings(events, {
        drawings: EVENT_DRAWINGS,
        exists: file => existsSync(publicDir + file),
        now: new Date(),
      })
    ).toEqual([])
  })

  it('dit quoi ajouter, et ignore les brouillons et les événements passés', () => {
    const event = { editorialStatus: 'published', lifecycleStatus: 'upcoming', eventDate: '2027-02-01T11:00:00+01:00' }
    const missing = missingDrawings(
      [
        { ...event, slug: 'nouveau' },
        { ...event, slug: 'brouillon', editorialStatus: 'draft' },
        { ...event, slug: 'passe', eventDate: '2026-02-01T11:00:00+01:00' },
      ],
      { drawings: {}, exists: file => !file.endsWith('.og.jpg'), now: new Date('2027-01-01') }
    )
    expect(missing).toEqual([
      'nouveau : ajoute son dessin à EVENT_DRAWINGS (model/event-drawings.ts)',
      'nouveau : ajoute le fichier apps/web/public/covers/events/nouveau.og.jpg',
    ])
  })
})
