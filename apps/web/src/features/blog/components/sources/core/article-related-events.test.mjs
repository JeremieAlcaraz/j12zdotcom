import { describe, expect, it } from 'bun:test'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import ArticleEventCard from './article-event-card.tsx'
import ArticleRelatedEvents from './article-related-events.tsx'
import {
  resolveArticleEventCards,
  sortArticleEventCards,
} from './article-event-card-resolver.ts'

function cardEvent(id, eventDate, isPast, replayUrl) {
  return {
    id,
    title: `Événement ${id}`,
    eventDate,
    eventDateLabel: eventDate.slice(0, 10),
    location: 'En ligne',
    image: `/covers/events/${id}.svg`,
    excerpt: `Description ${id}`,
    replayUrl,
    isPast,
  }
}

const upcomingNear = cardEvent('upcoming-near', '2026-07-30T12:30:00+02:00', false)
const upcomingFar = cardEvent('upcoming-far', '2026-09-12T12:30:00+02:00', false)
const pastRecent = cardEvent('past-recent', '2026-07-10T12:30:00+02:00', true, 'https://video.example/replay')
const pastOld = cardEvent('past-old', '2025-11-02T12:30:00+01:00', true)

function collectionEntries() {
  return [upcomingNear, upcomingFar, pastRecent, pastOld].map(event => ({
    id: event.id,
    data: {
      title: event.title,
      eventDate: event.eventDate,
      location: event.location,
      image: event.image,
      excerpt: event.excerpt,
      replayUrl: event.replayUrl,
      lifecycleStatus: event.isPast ? 'past' : 'upcoming',
    },
  }))
}

describe('related event ordering', () => {
  it('places nearest upcoming events first, followed by newest past events', () => {
    const sorted = sortArticleEventCards([pastOld, upcomingFar, pastRecent, upcomingNear])
    expect(sorted.map(event => event.id)).toEqual([
      'upcoming-near',
      'upcoming-far',
      'past-recent',
      'past-old',
    ])
  })

  it('resolves independently of author order', () => {
    const resolved = resolveArticleEventCards({
      eventSlugs: ['past-old', 'upcoming-far', 'past-recent', 'upcoming-near'],
      eventEntries: collectionEntries(),
      canRender: () => true,
      now: new Date('2026-07-21T10:00:00+02:00'),
    })

    expect(resolved.map(event => event.id)).toEqual([
      'upcoming-near',
      'upcoming-far',
      'past-recent',
      'past-old',
    ])
  })

  it('renders empty collections as no events while rejecting invalid and duplicate slugs', () => {
    expect(resolveArticleEventCards({
      eventSlugs: [],
      eventEntries: collectionEntries(),
      canRender: () => true,
    })).toEqual([])

    expect(() => resolveArticleEventCards({
      eventSlugs: null,
      eventEntries: collectionEntries(),
      canRender: () => true,
    })).toThrow('eventSlugs prop must be an array')

    expect(() => resolveArticleEventCards({
      eventSlugs: ['upcoming-near', ' '],
      eventEntries: collectionEntries(),
      canRender: () => true,
    })).toThrow('must be non-empty strings')

    expect(() => resolveArticleEventCards({
      eventSlugs: ['upcoming-near', 'upcoming-near'],
      eventEntries: collectionEntries(),
      canRender: () => true,
    })).toThrow('Duplicate event slug: upcoming-near')
  })
})

describe('ArticleEventCard lifecycle actions', () => {
  it('links upcoming events to their canonical page', () => {
    const html = renderToStaticMarkup(React.createElement(ArticleEventCard, {
      eventSlug: upcomingNear.id,
      event: upcomingNear,
      variant: 'compact',
    }))

    expect(html).toContain('BIENTÔT')
    expect(html).toContain('data-replay-state="not-applicable"')
    expect(html).toContain(`href="/events/${upcomingNear.id}"`)
    expect(html).toContain('Découvrir l’atelier')
  })

  it('links completed events directly to their replay', () => {
    const html = renderToStaticMarkup(React.createElement(ArticleEventCard, {
      eventSlug: pastRecent.id,
      event: pastRecent,
      variant: 'compact',
    }))

    expect(html).toContain('TERMINÉ')
    expect(html).toContain('data-replay-state="available"')
    expect(html).toContain('href="https://video.example/replay"')
    expect(html).toContain('target="_blank"')
    expect(html).toContain('Voir le replay')
  })

  it('renders a disabled replay control when no replay exists', () => {
    const html = renderToStaticMarkup(React.createElement(ArticleEventCard, {
      eventSlug: pastOld.id,
      event: pastOld,
      variant: 'compact',
    }))

    expect(html).toContain('TERMINÉ')
    expect(html).toContain('data-replay-state="unavailable"')
    expect(html).toContain('aria-disabled="true"')
    expect(html).toContain('Aucun replay n’est disponible')
    expect(html).not.toContain('href=')
  })
})

describe('ArticleRelatedEvents adaptive layout', () => {
  const render = events => renderToStaticMarkup(React.createElement(ArticleRelatedEvents, {
    eventSlugs: events.map(event => event.id),
    events,
  }))

  it('renders nothing for zero events', () => {
    expect(render([])).toBe('')
  })

  it('uses the standard compact layout for one event without navigation controls', () => {
    const html = render([upcomingNear])
    expect(html).toContain('Les événements liés au sujet')
    expect(html).toContain('article-related-events__track--count-1')
    expect(html).toContain('article-event-card--compact')
    expect(html).toContain('role="list"')
    expect(html).toContain('role="listitem"')
    expect(html).not.toContain('data-related-events-navigation')
  })

  it('uses container-adaptive compact layouts for two and three events', () => {
    const two = render([upcomingNear, pastRecent])
    expect(two).toContain('article-related-events__track--count-2')
    expect(two).toContain('data-related-events-navigation')

    const three = render([upcomingNear, upcomingFar, pastRecent])
    expect(three).toContain('article-related-events__track--count-3')
    expect(three.match(/article-event-card--compact/g)).toHaveLength(3)
    expect(three).toContain('aria-label="Événement suivant"')
  })

  it('uses an accessible controlled scroll track beyond three events', () => {
    const html = render([upcomingNear, upcomingFar, pastRecent, pastOld])
    expect(html).toContain('article-related-events__track--scroll')
    expect(html).toContain('tabindex="0"')
    expect(html).toContain('aria-label="Événements liés"')
    expect(html).toContain('Utilise les flèches ou fais défiler horizontalement')
    expect(html).toContain('data-related-events-current')
    expect(html).toContain('aria-controls=')
  })
})
