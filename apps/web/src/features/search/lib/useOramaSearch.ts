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
}

const SCHEMA = {
  id: 'string',
  title: 'string',
  excerpt: 'string',
  kind: 'string',
  themes: 'string[]',
  url: 'string',
  lifecycleStatus: 'string',
} as const

export type OramaStatus = 'idle' | 'loading' | 'ready' | 'error'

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

  const reset = useCallback(() => {
    setQuery('')
    setResults([])
  }, [])

  return { query, setQuery, results, status, reset }
}
