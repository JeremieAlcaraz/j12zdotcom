import { describe, expect, it } from 'bun:test'
import { getArticleEventCardCopy } from './article-event-card-copy.ts'
import { resolveArticleEventCard } from './article-event-card-resolver.ts'

const upcomingEvent = {
  id: 'productivite-douce-planifier-sans-epuiser-juillet-2026',
  data: {
    title: 'Productivité douce : planifier',
    eventDate: '2026-07-30T12:30:00+02:00',
    location: 'En ligne',
    image: '/covers/events/productivite-douce.svg',
    excerpt: 'Planifier avec clarté.',
    replayUrl: undefined,
    lifecycleStatus: 'upcoming',
  },
}

describe('resolveArticleEventCard', () => {
  it('derives display data from the canonical event entry', () => {
    expect(resolveArticleEventCard({
      eventSlug: upcomingEvent.id,
      eventEntries: [upcomingEvent],
      canRender: () => true,
      now: new Date('2026-07-21T10:00:00+02:00'),
    })).toEqual({
      id: upcomingEvent.id,
      title: 'Productivité douce : planifier',
      eventDateLabel: 'Jeu 30 Juil · 12h30',
      location: 'En ligne',
      image: '/covers/events/productivite-douce.svg',
      excerpt: 'Planifier avec clarté.',
      replayUrl: undefined,
      isPast: false,
    })
  })

  it('fails clearly when the slug is missing or unknown', () => {
    expect(() => resolveArticleEventCard({
      eventSlug: ' ',
      eventEntries: [upcomingEvent],
      canRender: () => true,
    })).toThrow('The eventSlug prop is required')

    expect(() => resolveArticleEventCard({
      eventSlug: 'event-inconnu',
      eventEntries: [upcomingEvent],
      canRender: () => true,
    })).toThrow('Unknown event slug: event-inconnu')
  })

  it('refuses an event hidden by the active content mirror', () => {
    expect(() => resolveArticleEventCard({
      eventSlug: upcomingEvent.id,
      eventEntries: [upcomingEvent],
      canRender: () => false,
    })).toThrow('Event is not available in this content mirror')
  })
})

describe('getArticleEventCardCopy', () => {
  it('uses upcoming-event defaults', () => {
    expect(getArticleEventCardCopy({ isPast: false, hasReplay: false })).toEqual({
      eyebrow: 'Atelier lié',
      ctaLabel: 'Découvrir l’atelier',
    })
  })

  it('uses replay-aware defaults for a past event', () => {
    expect(getArticleEventCardCopy({ isPast: true, hasReplay: true })).toEqual({
      eyebrow: 'Replay disponible',
      ctaLabel: 'Voir l’événement et le replay',
    })
  })

  it('does not promise a replay when none exists', () => {
    expect(getArticleEventCardCopy({ isPast: true, hasReplay: false })).toEqual({
      eyebrow: 'Événement passé',
      ctaLabel: 'Revoir l’événement',
    })
  })

  it('accepts meaningful editorial label overrides', () => {
    expect(getArticleEventCardCopy({
      isPast: false,
      hasReplay: false,
      eyebrow: ' Pour pratiquer ',
      ctaLabel: ' Réserver ma place ',
    })).toEqual({
      eyebrow: 'Pour pratiquer',
      ctaLabel: 'Réserver ma place',
    })
  })

  it('ignores blank label overrides', () => {
    expect(getArticleEventCardCopy({
      isPast: false,
      hasReplay: false,
      eyebrow: '   ',
      ctaLabel: '',
    })).toEqual({
      eyebrow: 'Atelier lié',
      ctaLabel: 'Découvrir l’atelier',
    })
  })
})
