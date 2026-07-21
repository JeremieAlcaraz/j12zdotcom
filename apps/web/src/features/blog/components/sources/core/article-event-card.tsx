import React from 'react'
import { getArticleEventCardCopy } from './article-event-card-copy'
import './article-event-card.css'

export type ArticleEventCardAuthorProps = {
  eventSlug: string
  eyebrow?: string
  ctaLabel?: string
}

export type ArticleEventCardEvent = {
  id: string
  title: string
  eventDateLabel: string
  location: string
  image: string
  excerpt?: string
  replayUrl?: string
  isPast: boolean
}

type ArticleEventCardProps = ArticleEventCardAuthorProps & {
  event: ArticleEventCardEvent
}

export default function ArticleEventCard({
  eventSlug,
  event,
  eyebrow,
  ctaLabel,
}: ArticleEventCardProps) {
  if (eventSlug.trim() !== event.id) {
    throw new Error(`[ArticleEventCard] Resolved event does not match slug: ${eventSlug}`)
  }

  const copy = getArticleEventCardCopy({
    isPast: event.isPast,
    hasReplay: Boolean(event.replayUrl),
    eyebrow,
    ctaLabel,
  })

  return (
    <aside className="article-event-card not-prose" aria-label={`Événement lié : ${event.title}`}>
      <a className="article-event-card__link" href={`/events/${event.id}`}>
        <span className="article-event-card__media" aria-hidden="true">
          <img src={event.image} alt="" loading="lazy" decoding="async" />
        </span>

        <span className="article-event-card__content">
          <span className="article-event-card__eyebrow">{copy.eyebrow}</span>
          <strong className="article-event-card__title">{event.title}</strong>

          <span className="article-event-card__meta">
            <span className="article-event-card__meta-item">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z" />
              </svg>
              {event.eventDateLabel}
            </span>
            <span className="article-event-card__meta-item">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {event.location}
            </span>
          </span>

          {event.excerpt && (
            <span className="article-event-card__description">{event.excerpt}</span>
          )}

          <span className="article-event-card__cta">
            {copy.ctaLabel}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
        </span>
      </a>
    </aside>
  )
}
