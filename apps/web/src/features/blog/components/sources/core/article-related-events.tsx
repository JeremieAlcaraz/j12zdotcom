import React, { useId } from 'react'
import ArticleEventCard, {
  type ArticleEventCardEvent,
} from './article-event-card'
import './article-related-events-layout.css'

export type ArticleRelatedEventsAuthorProps = {
  eventSlugs: string[]
  title?: string
}

type ArticleRelatedEventsProps = ArticleRelatedEventsAuthorProps & {
  events: ArticleEventCardEvent[]
}

function NavigationArrow({ direction }: { direction: 'previous' | 'next' }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {direction === 'previous'
        ? <path d="M19 12H5m6 6-6-6 6-6" />
        : <path d="M5 12h14m-6-6 6 6-6 6" />}
    </svg>
  )
}

export default function ArticleRelatedEvents({
  eventSlugs,
  events,
  title = 'Les événements liés au sujet',
}: ArticleRelatedEventsProps) {
  if (events.length !== eventSlugs.length) {
    throw new Error('[ArticleRelatedEvents] Resolved event count does not match eventSlugs.')
  }

  const titleId = useId()
  const trackId = useId()
  const hintId = useId()
  const count = events.length
  const canOverflow = count > 1
  const trackClass = count > 3
    ? 'article-related-events__track article-related-events__track--scroll'
    : `article-related-events__track article-related-events__track--count-${count}`

  return (
    <section
      className="article-related-events not-prose"
      aria-labelledby={titleId}
      data-related-events-root
      data-event-count={count}
      data-overflowing="false"
    >
      <div className="article-related-events__header">
        <h2 id={titleId} className="article-related-events__title">
          {title.trim() || 'Les événements liés au sujet'}
        </h2>

        {canOverflow && (
          <div className="article-related-events__navigation" data-related-events-navigation hidden>
            <span className="article-related-events__counter" aria-live="polite" aria-atomic="true">
              <span data-related-events-current>1</span>
              <span aria-hidden="true"> / </span>
              <span className="sr-only"> sur </span>
              {count}
            </span>
            <button
              type="button"
              className="article-related-events__nav-button"
              aria-label="Événement précédent"
              aria-controls={trackId}
              data-related-events-previous
              disabled
            >
              <NavigationArrow direction="previous" />
            </button>
            <button
              type="button"
              className="article-related-events__nav-button"
              aria-label="Événement suivant"
              aria-controls={trackId}
              data-related-events-next
            >
              <NavigationArrow direction="next" />
            </button>
          </div>
        )}
      </div>

      <div
        id={trackId}
        className={trackClass}
        tabIndex={canOverflow ? 0 : undefined}
        aria-label={canOverflow ? 'Événements liés, liste adaptative' : undefined}
        aria-describedby={canOverflow ? hintId : undefined}
        data-related-events-track
      >
        {events.map(event => (
          <ArticleEventCard
            key={event.id}
            eventSlug={event.id}
            event={event}
            variant={count === 1 ? 'featured' : 'compact'}
          />
        ))}
      </div>

      {canOverflow && (
        <p id={hintId} className="article-related-events__hint" data-related-events-hint hidden>
          Utilise les flèches ou fais défiler horizontalement pour découvrir les autres événements.
        </p>
      )}
    </section>
  )
}
