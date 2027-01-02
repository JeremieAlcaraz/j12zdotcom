/**
 * Hook partagé — initialisation Orama + recherche
 *
 * Utilisé par SearchIsland (page /search) et SearchModal (navbar).
 * L'index est chargé une fois au montage et mis en cache dans dbRef.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { create, insertMultiple, search } from '@orama/orama'
import type { Orama } from '@orama/orama'
import { nextEvents, sortSearchResults, type SearchDocument } from './searchDocuments'

const SCHEMA = {
  id: 'string',
  title: 'string',
  excerpt: 'string',
  kind: 'string',
  themes: 'string[]',
  url: 'string',
  lifecycleStatus: 'string',
  eventDate: 'string',
} as const

export type OramaStatus = 'idle' | 'loading' | 'ready' | 'error'

const SEARCH_RESULT_LIMIT = 12
// Larger candidate pool lets upcoming events survive Orama ranking before final display slicing.
const SEARCH_CANDIDATE_LIMIT = 36
const NEXT_EVENTS_LIMIT = 3

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useOramaSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchDocument[]>([])
  const [upcomingEvents, setUpcomingEvents] = useState<SearchDocument[]>([])
  const [status, setStatus] = useState<OramaStatus>('idle')
  const dbRef = useRef<Orama<typeof SCHEMA> | null>(null)

  useEffect(() => {
    let cancelled = false

    async function init() {
      setStatus('loading')
      try {
        const res = await fetch('/search-index.json')
        if (!res.ok) throw new Error('Failed to load search index')
        const documents: SearchDocument[] = await res.json()

        const db = create({ schema: SCHEMA })
        await insertMultiple(db, documents as any)

        if (!cancelled) {
          dbRef.current = db
          setUpcomingEvents(nextEvents(documents, NEXT_EVENTS_LIMIT))
          setStatus('ready')
        }
      } catch {
        if (!cancelled) setStatus('error')
      }
    }

    init()
    return () => { cancelled = true }
  }, [])

  const runSearch = useCallback(async (term: string) => {
    const db = dbRef.current
    if (!db || !term.trim()) {
      setResults([])
      return
    }

    const result = await search(db, {
      term,
      properties: ['title', 'excerpt', 'themes'],
      // Sur un mot très court comme « IA », une faute tolérée ferait tout remonter
      tolerance: term.trim().length > 3 ? 1 : 0,
      limit: SEARCH_CANDIDATE_LIMIT,
    })

    const documents = result.hits.map(h => h.document as unknown as SearchDocument)
    setResults(sortSearchResults(documents).slice(0, SEARCH_RESULT_LIMIT))
  }, [])

  // `status` : relance la recherche si on a tapé avant la fin du chargement de l'index
  useEffect(() => {
    runSearch(query)
  }, [query, status, runSearch])

  const reset = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { query, setQuery, results, upcomingEvents, status, reset }
}
