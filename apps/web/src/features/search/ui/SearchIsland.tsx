/**
 * SearchIsland — React island pour la page /search
 *
 * Version pleine page : barre de recherche + résultats groupés par kind.
 */

import { SoftBadge } from '../../../shared/ui/rich-content'
import { useOramaSearch } from '../lib/useOramaSearch'

// ---------------------------------------------------------------------------
// UI helpers
// ---------------------------------------------------------------------------

export const KIND_LABEL: Record<string, string> = {
  article: 'Articles',
  offer: 'Ressources',
  event: 'Ateliers',
}

export const KIND_BADGE: Record<string, string> = {
  article: 'bg-base-200 text-base-content',
  offer: 'bg-primary/10 text-[var(--ds-primary-ink)]',
  event: 'bg-secondary/10 text-secondary',
}

export const KIND_ORDER = ['article', 'offer', 'event']

export function isPastEventResult(item: { kind: string; lifecycleStatus: string }) {
  return item.kind === 'event' && item.lifecycleStatus === 'past'
}

const eventSearchDateFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric',
})

export function formatEventSearchDate(item: { kind: string; eventDate: string }) {
  if (item.kind !== 'event' || !item.eventDate) return null

  const date = new Date(item.eventDate)
  if (Number.isNaN(date.getTime())) return null

  return `📆 ${eventSearchDateFormatter.format(date)}`
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SearchIsland() {
  const { query, setQuery, results, status } = useOramaSearch()

  const grouped = KIND_ORDER.reduce<Record<string, typeof results>>((acc, kind) => {
    const items = results.filter(r => r.kind === kind)
    if (items.length > 0) acc[kind] = items
    return acc
  }, {})

  const hasResults = results.length > 0
  const isEmpty = query.trim().length > 0 && !hasResults && status === 'ready'

  return (
    <div className="mx-auto max-w-2xl">
      {/* Barre de recherche */}
      <div className="relative">
        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base-content/40 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
        </span>
        <input
          type="search"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder={status === 'loading' ? 'Chargement…' : 'notion, crm, atelier…'}
          disabled={status !== 'ready'}
          className="input input-bordered w-full pl-11 pr-4 focus:outline-none focus:border-primary"
          autoFocus
        />
      </div>

      {/* Résultats groupés */}
      {hasResults && (
        <div className="mt-6 space-y-6">
          {Object.entries(grouped).map(([kind, items]) => (
            <section key={kind}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-base-content/50">
                {KIND_LABEL[kind] ?? kind}
              </h2>
              <ul className="space-y-2">
                {items.map(item => {
                  const formattedEventDate = formatEventSearchDate(item)

                  return (
                    <li key={item.id}>
                      <a
                        href={item.url}
                        className="group flex flex-col gap-1 rounded-xl border border-base-300 bg-base-100 px-4 py-3 transition hover:border-primary hover:shadow-sm"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="font-semibold leading-snug text-base-content group-hover:text-[var(--ds-primary-ink)] line-clamp-1">
                              {item.title}
                            </p>
                            {formattedEventDate && (
                              <p className="mt-0.5 text-xs font-medium text-base-content/50">
                                {formattedEventDate}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            {isPastEventResult(item) && (
                              <SoftBadge color="primary" className="mx-0 px-2 py-0.5 text-[0.68rem]">
                                Terminé
                              </SoftBadge>
                            )}
                            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${KIND_BADGE[item.kind] ?? 'bg-base-200'}`}>
                              {KIND_LABEL[item.kind] ?? item.kind}
                            </span>
                          </div>
                        </div>
                        {item.excerpt && (
                          <p className="text-sm text-base-content/60 line-clamp-1">{item.excerpt}</p>
                        )}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      )}

      {isEmpty && (
        <p className="mt-8 text-center text-base-content/50">
          Aucun résultat pour « {query} »
        </p>
      )}

      {status === 'error' && (
        <p className="mt-8 text-center text-error">
          Impossible de charger l'index de recherche.
        </p>
      )}
    </div>
  )
}
