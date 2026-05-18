/**
 * Hook partagé — initialisation Orama + recherche
 *
 * Utilisé par SearchIsland (page /search) et SearchModal (navbar).
 * L'index est chargé une fois au montage et mis en cache dans dbRef.
 */

import { useState, useEffect, useRef, useCallback } from 'react'
import { create, insertMultiple, search } from '@orama/orama'
import type { Orama } from '@orama/orama'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type SearchDocument = {
  id: string
  title: string
  excerpt: string
  kind: string
  themes: string[]
  url: string
  lifecycleStatus: string
  eventDate: string
}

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

function eventStatusRank(item: SearchDocument) {
  return item.lifecycleStatus === 'upcoming' ? 0 : 1
}

function eventTime(item: SearchDocument) {
  const time = Date.parse(item.eventDate)
  return Number.isNaN(time) ? Number.POSITIVE_INFINITY : time
}

function sortSearchResults(documents: SearchDocument[]) {
  const sortedEvents = documents
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.kind === 'event')
    .sort((a, b) => {
      const statusDelta = eventStatusRank(a.item) - eventStatusRank(b.item)
      if (statusDelta !== 0) return statusDelta

      if (a.item.lifecycleStatus === 'upcoming' && b.item.lifecycleStatus === 'upcoming') {
        const dateDelta = eventTime(a.item) - eventTime(b.item)
        if (dateDelta !== 0) return dateDelta
      }

      return a.index - b.index
    })
    .map(({ item }) => item)

  return documents.map(item => item.kind === 'event' ? sortedEvents.shift()! : item)
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useOramaSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchDocument[]>([])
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
      tolerance: 1,
      limit: SEARCH_CANDIDATE_LIMIT,
    })

    const documents = result.hits.map(h => h.document as unknown as SearchDocument)
    setResults(sortSearchResults(documents).slice(0, SEARCH_RESULT_LIMIT))
  }, [])

  useEffect(() => {
    runSearch(query)
  }, [query, runSearch])

  const reset = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { query, setQuery, results, status, reset }
}
