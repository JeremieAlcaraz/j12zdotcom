import React from 'react'
import { getArticleEventCardCopy } from './article-event-card-copy'
import './article-event-card.css'

export type ArticleEventCardAuthorProps = {
  eventSlug: string
  eyebrow?: string
  ctaLabel?: string
}

export type ArticleEventCardVariant = 'featured' | 'compact'

export type ArticleEventCardEvent = {
  id: string
  title: string
  eventDate: string
  eventDateLabel: string
  location: string
  image: string
  excerpt?: string
  replayUrl?: string
  isPast: boolean
}

type ArticleEventCardProps = ArticleEventCardAuthorProps & {
  event: ArticleEventCardEvent
  variant?: ArticleEventCardVariant
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

export default function ArticleEventCard({
  eventSlug,
  event,
  eyebrow,
  ctaLabel,
  variant = 'featured',
}: ArticleEventCardProps) {
  if (eventSlug.trim() !== event.id) {
    throw new Error(`[ArticleEventCard] Resolved event does not match slug: ${eventSlug}`)
  }

  const copy = getArticleEventCardCopy({
    isPast: event.isPast,
    eyebrow,
    ctaLabel,
  })
  const ctaHref = event.isPast ? event.replayUrl : `/events/${event.id}`
  const isExternalCta = Boolean(ctaHref && /^https?:\/\//.test(ctaHref))

  return (
    <article
      className={`article-event-card article-event-card--${variant} not-prose`}
      aria-label={`Événement lié : ${event.title}`}
      data-event-state={event.isPast ? 'past' : 'upcoming'}
    >
      <div className="article-event-card__surface">
        <div className="article-event-card__media">
          <img src={event.image} alt="" loading="lazy" decoding="async" />
          <span className="article-event-card__status">{copy.statusLabel}</span>
        </div>

        <div className="article-event-card__content">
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

          {ctaHref ? (
            <a
              className="article-event-card__cta"
              href={ctaHref}
              target={isExternalCta ? '_blank' : undefined}
              rel={isExternalCta ? 'noopener noreferrer' : undefined}
            >
              {copy.ctaLabel}
              <ArrowIcon />
            </a>
          ) : (
            <span
              className="article-event-card__cta article-event-card__cta--disabled"
              role="link"
              aria-disabled="true"
              title="Aucun replay n’est disponible pour cet événement."
            >
              {copy.ctaLabel}
              <ArrowIcon />
            </span>
          )}
        </div>
      </div>
    </article>
  )
}
