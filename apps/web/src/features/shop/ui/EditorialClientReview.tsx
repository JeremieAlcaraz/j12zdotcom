import { ExternalLink } from 'lucide-react'

export type EditorialClientReviewProps = {
  quote: string
  author: string
  role?: string
  photo?: string
  sourceLabel?: string
  sourceUrl?: string
}

export function EditorialClientReview({
  quote,
  author,
  role,
  photo,
  sourceLabel,
  sourceUrl,
}: EditorialClientReviewProps) {
  return (
    <article className="formation-editorial-review-card" aria-label={`Avis client de ${author}`}>
      <div className="formation-editorial-review-card__header">
        {photo && (
          <img
            className="formation-editorial-review-card__avatar"
            src={photo}
            alt={`Portrait de ${author}`}
            width="96"
            height="96"
            loading="lazy"
            decoding="async"
          />
        )}
        <div className="formation-editorial-review-card__source-row">
          {sourceLabel && <span className="formation-editorial-review-card__source">{sourceLabel}</span>}
          {sourceUrl && (
            <a
              className="formation-editorial-review-card__link"
              href={sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Voir la source
              <ExternalLink aria-hidden="true" />
            </a>
          )}
        </div>
      </div>

      <blockquote>
        <p>{quote}</p>
      </blockquote>

      <footer>
        <strong>{author}</strong>
        {role && <span>{role}</span>}
      </footer>
    </article>
  )
}
