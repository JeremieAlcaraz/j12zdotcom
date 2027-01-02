/**
 * SearchModal — fenêtre de recherche
 *
 * S'ouvre avec ⌘K, par `ref.open()` (panneau du compte) ou par un lien
 * `data-open-search` (pied de page, blog). Flèches et Entrée pour choisir, filtres par type. Fermeture : Échap, clic à côté ou bouton.
 */

import { useRef, useState, useEffect, useCallback, useId, useImperativeHandle } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, Ref } from 'react'
import { ArrowRight, Calendar, Search, X } from 'lucide-react'
import {
  KIND_LABEL,
  KIND_ORDER,
  formatEventSearchDate,
  isPastEventResult,
  type SearchDocument,
} from '../lib/searchDocuments'
import { useOramaSearch } from '../lib/useOramaSearch'
import './search-modal.css'

export interface SearchModalHandle {
  open: () => void
}

const SUGGESTIONS = ['Notion', 'IA', 'Productivité', 'Ticket']

function Result({ id, item, isActive, onHover, onOpen }: {
  id: string
  item: SearchDocument
  isActive: boolean
  onHover: () => void
  onOpen: () => void
}) {
  const date = formatEventSearchDate(item)

  return (
    <a
      id={id}
      href={item.url}
      role="option"
      aria-selected={isActive}
      tabIndex={-1}
      className="search-result"
      onMouseMove={onHover}
      onClick={onOpen}
    >
      <img src={item.image} alt="" data-tone={item.tone || undefined} loading="lazy" />
      <span className="search-result__text">
        <span className="search-result__title">{item.title}</span>
        {date && (
          <span className="search-result__date">
            <Calendar aria-hidden="true" />
            {date}
          </span>
        )}
        {item.excerpt && <span className="search-result__excerpt">{item.excerpt}</span>}
      </span>
      {isPastEventResult(item) && <span className="search-result__past">Terminé</span>}
      <ArrowRight className="search-result__go" aria-hidden="true" />
    </a>
  )
}

export default function SearchModal({ ref }: { ref?: Ref<SearchModalHandle> }) {
  const baseId = useId()
  const listId = `${baseId}-list`
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const addedNativeCursorRef = useRef(false)
  const [kindFilter, setKindFilter] = useState<string | null>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const { query, setQuery, results, upcomingEvents, status, reset } = useOramaSearch()

  const restoreGlobalCursor = useCallback(() => {
    if (!addedNativeCursorRef.current) return
    document.body.classList.remove('native-cursor')
    addedNativeCursorRef.current = false
  }, [])

  const search = useCallback((nextQuery: string) => {
    setQuery(nextQuery)
    setKindFilter(null)
    setActiveIndex(0)
  }, [setQuery])

  const open = useCallback(() => {
    if (!document.body.classList.contains('native-cursor')) {
      document.body.classList.add('native-cursor')
      addedNativeCursorRef.current = true
    }

    dialogRef.current?.showModal()
    inputRef.current?.focus()
  }, [])

  useImperativeHandle(ref, () => ({ open }), [open])

  const close = useCallback(() => dialogRef.current?.close(), [])

  const handleDialogClose = () => {
    restoreGlobalCursor()
    reset()
    setKindFilter(null)
    setActiveIndex(0)
  }

  // Raccourci clavier global : Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        if (dialogRef.current?.open) close()
        else open()
      }
    }
    document.addEventListener('keydown', handler)
    return () => {
      document.removeEventListener('keydown', handler)
      restoreGlobalCursor()
    }
  }, [open, close, restoreGlobalCursor])

  // En phase de capture : passe avant la navigation d'Astro. Un clic avec ⌘ ou Ctrl suit le lien.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      if (!(e.target as Element).closest('[data-open-search]')) return
      e.preventDefault()
      open()
    }
    document.addEventListener('click', handler, true)
    return () => document.removeEventListener('click', handler, true)
  }, [open])

  const hasQuery = query.trim().length > 0
  const hasResults = hasQuery && results.length > 0
  const isEmpty = hasQuery && !hasResults && status === 'ready'

  const sections = hasQuery
    ? KIND_ORDER.filter(kind => !kindFilter || kind === kindFilter).map(kind => ({
        title: KIND_LABEL[kind],
        items: results.filter(item => item.kind === kind),
      }))
    : [{ title: 'Prochains ateliers', items: upcomingEvents }]
  const visibleSections = sections.filter(({ items }) => items.length > 0)
  const visibleItems = visibleSections.flatMap(({ items }) => items)
  const selectedIndex = Math.min(activeIndex, visibleItems.length - 1)
  const optionId = (index: number) => `${baseId}-option-${index}`

  const filters = [
    { kind: null, label: 'Tout', count: results.length },
    ...KIND_ORDER.map(kind => ({
      kind,
      label: KIND_LABEL[kind],
      count: results.filter(item => item.kind === kind).length,
    })),
  ]

  const handleInputKeyDown = (e: ReactKeyboardEvent) => {
    if (e.nativeEvent.isComposing || visibleItems.length === 0) return

    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      const step = e.key === 'ArrowDown' ? 1 : -1
      const nextIndex = Math.max(0, Math.min(visibleItems.length - 1, selectedIndex + step))
      setActiveIndex(nextIndex)
      document.getElementById(optionId(nextIndex))?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      document.getElementById(optionId(selectedIndex))?.click()
    }
  }

  const suggestions = (
    <div className="search-dialog__chips">
      {SUGGESTIONS.map(suggestion => (
        <button
          key={suggestion}
          type="button"
          className="search-chip"
          onClick={() => {
            search(suggestion)
            inputRef.current?.focus()
          }}
        >
          {suggestion}
        </button>
      ))}
    </div>
  )

  return (
    <dialog
      ref={dialogRef}
      className="search-dialog"
      aria-labelledby={`${baseId}-title`}
      onClick={e => {
        if (e.target === e.currentTarget) close()
      }}
      onClose={handleDialogClose}
    >
      <img className="search-dialog__cat" src="/covers/pages/chat-detective.svg" alt="" width="185" height="200" />
      <div className="search-dialog__panel">
        <div className="search-dialog__head">
          <h2 id={`${baseId}-title`}>Tu cherches quoi ?</h2>
          <button type="button" className="search-dialog__close" aria-label="Fermer" onClick={close}>
            <span aria-hidden="true">Échap</span>
            <X aria-hidden="true" />
          </button>

          <div className="search-field">
            <Search aria-hidden="true" />
            <input
              ref={inputRef}
              type="text"
              role="combobox"
              aria-label="Rechercher"
              aria-expanded={visibleItems.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={visibleItems.length > 0 ? optionId(selectedIndex) : undefined}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              enterKeyHint="search"
              value={query}
              onChange={e => search(e.target.value)}
              onKeyDown={handleInputKeyDown}
              placeholder="notion, IA, ticket…"
            />
            {query && (
              <button
                type="button"
                className="search-field__clear"
                aria-label="Effacer"
                onClick={() => {
                  search('')
                  inputRef.current?.focus()
                }}
              >
                <X aria-hidden="true" />
              </button>
            )}
          </div>

          {hasResults && (
            <div className="search-dialog__filters" role="group" aria-label="Filtrer les résultats">
              {filters.map(({ kind, label, count }) => (
                <button
                  key={label}
                  type="button"
                  className="search-chip"
                  aria-pressed={kindFilter === kind}
                  disabled={count === 0}
                  onClick={() => {
                    setKindFilter(kind)
                    setActiveIndex(0)
                  }}
                >
                  {label} {count}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="search-dialog__body">
          {!hasQuery && suggestions}

          <div id={listId} role="listbox" aria-label={hasQuery ? 'Résultats' : 'Prochains ateliers'}>
            {visibleSections.map(({ title, items }) => (
              <section key={title} role="group" aria-label={title}>
                <h3 aria-hidden="true">{title}</h3>
                {items.map(item => {
                  const index = visibleItems.indexOf(item)
                  return (
                    <Result
                      key={item.url}
                      id={optionId(index)}
                      item={item}
                      isActive={index === selectedIndex}
                      onHover={() => setActiveIndex(index)}
                      onOpen={close}
                    />
                  )
                })}
              </section>
            ))}
          </div>

          <div role="status">
            {isEmpty && (
              <div className="search-dialog__message">
                <p className="search-dialog__message-title">Rien trouvé pour « {query.trim()} »</p>
                <p>Essaie un mot plus court, ou l’une de ces idées.</p>
              </div>
            )}
            {hasQuery && status === 'loading' && <p className="search-dialog__message">Je cherche…</p>}
            {status === 'error' && (
              <p className="search-dialog__message">La recherche ne répond pas. Recharge la page pour réessayer.</p>
            )}
          </div>
          {isEmpty && suggestions}
        </div>
      </div>
    </dialog>
  )
}
