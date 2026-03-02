/**
 * SearchIsland — React island pour la recherche full-text Orama
 *
 * Charge /search-index.json au montage, crée une DB Orama client-side,
 * et affiche les résultats instantanément groupés par kind.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { create, insertMultiple, search } from '@orama/orama'
import type { Orama } from '@orama/orama'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type SearchDocument = {
  id: string
  title: string
  excerpt: string
  kind: string
  themes: string[]
  url: string
}

const SCHEMA = {
  id: 'string',
  title: 'string',
  excerpt: 'string',
  kind: 'string',
  themes: 'string[]',
  url: 'string',
} as const

type OramaDB = Orama<typeof SCHEMA>

// ---------------------------------------------------------------------------
// UI helpers
// ---------------------------------------------------------------------------

const KIND_LABEL: Record<string, string> = {
  article: 'Articles',
  offer: 'Ressources',
  event: 'Ateliers',
}

const KIND_BADGE: Record<string, string> = {
  article: 'bg-base-200 text-base-content',
  offer: 'bg-primary/10 text-primary',
  event: 'bg-secondary/10 text-secondary',
}

const KIND_ORDER = ['article', 'offer', 'event']

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SearchIsland() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchDocument[]>([])
  const [status, setStatus] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const dbRef = useRef<OramaDB | null>(null)

  // Charge et initialise la DB Orama au montage
  useEffect(() => {
    let cancelled = false

    async function init() {
      setStatus('loading')
      try {
        const res = await fetch('/search-index.json')
        if (!res.ok) throw new Error('Failed to load search index')
        const documents: SearchDocument[] = await res.json()

        const db = await create({ schema: SCHEMA })
        await insertMultiple(db, documents as any)

        if (!cancelled) {
          dbRef.current = db
          setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    init()
    return () => { cancelled = true }
  }, [])

  // Recherche à chaque changement de query
  const runSearch = useCallback(async (term: string) => {
    const db = dbRef.current
    if (!db || !term.trim()) {
      setResults([])
      return
    }

    const result = await search(db, {
      term,
      properties: ['title', 'excerpt', 'themes'],
      tolerance: 1,
      limit: 12,
    })

    setResults(result.hits.map(h => h.document as unknown as SearchDocument))
  }, [])

  useEffect(() => {
    runSearch(query)
  }, [query, runSearch])

  // Group results by kind
  const grouped = KIND_ORDER.reduce<Record<string, SearchDocument[]>>((acc, kind) => {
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

      {/* Résultats */}
      {hasResults && (
        <div className="mt-6 space-y-6">
          {Object.entries(grouped).map(([kind, items]) => (
            <section key={kind}>
              <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-base-content/50">
                {KIND_LABEL[kind] ?? kind}
              </h2>
              <ul className="space-y-2">
                {items.map(item => (
                  <li key={item.id}>
                    <a
                      href={item.url}
                      className="group flex flex-col gap-1 rounded-xl border border-base-300 bg-base-100 px-4 py-3 transition hover:border-primary hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-semibold leading-snug text-base-content group-hover:text-primary line-clamp-1">
                          {item.title}
                        </p>
                        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${KIND_BADGE[item.kind] ?? 'bg-base-200'}`}>
                          {KIND_LABEL[item.kind] ?? item.kind}
                        </span>
                      </div>
                      {item.excerpt && (
                        <p className="text-sm text-base-content/60 line-clamp-1">{item.excerpt}</p>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {/* État vide */}
      {isEmpty && (
        <p className="mt-8 text-center text-base-content/50">
          Aucun résultat pour « {query} »
        </p>
      )}

      {/* Erreur */}
      {status === 'error' && (
        <p className="mt-8 text-center text-error">
          Impossible de charger l'index de recherche.
        </p>
      )}
    </div>
  )
}
