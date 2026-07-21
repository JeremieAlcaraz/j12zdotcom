import React, { useId } from 'react'
import ArticleEventCard, {
  type ArticleEventCardEvent,
} from './article-event-card'
import './article-related-events.css'

export type ArticleRelatedEventsAuthorProps = {
  eventSlugs: string[]
  title?: string
}

type ArticleRelatedEventsProps = ArticleRelatedEventsAuthorProps & {
  events: ArticleEventCardEvent[]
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
  const hintId = useId()
  const count = events.length
  const isScrollable = count > 3
  const trackClass = isScrollable
    ? 'article-related-events__track article-related-events__track--scroll'
    : `article-related-events__track article-related-events__track--count-${count}`

  return (
    <section className="article-related-events not-prose" aria-labelledby={titleId}>
      <h2 id={titleId} className="article-related-events__title">
        {title.trim() || 'Les événements liés au sujet'}
      </h2>

      <div
        className={trackClass}
        tabIndex={isScrollable ? 0 : undefined}
        aria-label={isScrollable ? 'Événements liés, liste défilante' : undefined}
        aria-describedby={isScrollable ? hintId : undefined}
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

      {isScrollable && (
        <p id={hintId} className="article-related-events__hint">
          Fais défiler horizontalement pour découvrir les autres événements.
        </p>
      )}
    </section>
  )
}
