/**
 * SearchModal — bouton icône navbar + modale de recherche
 *
 * Bouton loupe dans la navbar → ouvre une modale avec le champ de recherche
 * et les résultats Orama. Fermeture : ESC, clic backdrop, ou bouton ✕.
 */

import { useRef, useEffect, useCallback } from 'react'
import { SoftBadge } from '../../../shared/ui/rich-content'
import { useOramaSearch } from '../lib/useOramaSearch'
import { KIND_LABEL, KIND_BADGE, KIND_ORDER, formatEventSearchDate, isPastEventResult } from './SearchIsland'

export default function SearchModal() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const addedNativeCursorRef = useRef(false)
  const { query, setQuery, results, status, reset } = useOramaSearch()

  const restoreGlobalCursor = useCallback(() => {
    if (!addedNativeCursorRef.current) return
    document.body.classList.remove('native-cursor')
    addedNativeCursorRef.current = false
  }, [])

  const open = useCallback(() => {
    if (!document.body.classList.contains('native-cursor')) {
      document.body.classList.add('native-cursor')
      addedNativeCursorRef.current = true
    }

    dialogRef.current?.showModal()
    // Focus l'input après l'animation d'ouverture
    setTimeout(() => inputRef.current?.focus(), 50)
  }, [])

  const close = useCallback(() => {
    dialogRef.current?.close()
    restoreGlobalCursor()
    reset()
  }, [reset, restoreGlobalCursor])

  // Fermeture sur clic backdrop (click sur la modale hors du contenu)
  const handleBackdropClick = useCallback((e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) close()
  }, [close])

  const handleDialogClose = useCallback(() => {
    restoreGlobalCursor()
    reset()
  }, [reset, restoreGlobalCursor])

  // Raccourci clavier global : Cmd/Ctrl+K
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        dialogRef.current?.open ? close() : open()
      }
    }
    document.addEventListener('keydown', handler)
    return () => {
      document.removeEventListener('keydown', handler)
      restoreGlobalCursor()
    }
  }, [open, close, restoreGlobalCursor])

  const grouped = KIND_ORDER.reduce<Record<string, typeof results>>((acc, kind) => {
    const items = results.filter(r => r.kind === kind)
    if (items.length > 0) acc[kind] = items
    return acc
  }, {})

  const hasResults = results.length > 0
  const isEmpty = query.trim().length > 0 && !hasResults && status === 'ready'

  return (
    <>
      {/* Bouton navbar */}
      <button
        onClick={open}
        className="btn btn-ghost btn-circle"
        aria-label="Recherche (⌘K)"
        title="Recherche (⌘K)"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        </svg>
      </button>

      {/* Modale */}
      <dialog
        ref={dialogRef}
        onClick={handleBackdropClick}
        onClose={handleDialogClose}
        className="modal"
      >
        <div className="modal-box w-full max-w-xl p-0 overflow-hidden">
          {/* Header modale : input + fermer */}
          <div className="flex items-center gap-3 border-b border-base-300 px-4 py-3">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-base-content/40">
              <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
            </svg>
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={status === 'loading' ? 'Chargement…' : 'notion, crm, atelier…'}
              disabled={status !== 'ready'}
              className="flex-1 bg-transparent text-base outline-none placeholder:text-base-content/40"
            />
            <button
              onClick={close}
              className="btn btn-ghost btn-xs text-base-content/50"
              aria-label="Fermer"
            >
              ESC
            </button>
          </div>

          {/* Corps : résultats */}
          <div className="max-h-[60vh] overflow-y-auto px-4 py-3">
            {hasResults && (
              <div className="space-y-5">
                {Object.entries(grouped).map(([kind, items]) => (
                  <section key={kind}>
                    <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-base-content/40">
                      {KIND_LABEL[kind] ?? kind}
                    </h3>
                    <ul className="space-y-1">
                      {items.map(item => {
                        const formattedEventDate = formatEventSearchDate(item)

                        return (
                          <li key={item.id}>
                            <a
                              href={item.url}
                              onClick={close}
                              className="group flex items-start justify-between gap-3 rounded-lg px-3 py-2 transition hover:bg-base-200"
                            >
                              <div className="min-w-0">
                                <p className="font-medium leading-snug text-base-content group-hover:text-[var(--ds-primary-ink)] line-clamp-1 text-sm">
                                  {item.title}
                                </p>
                                {formattedEventDate && (
                                  <p className="mt-0.5 text-xs font-medium text-base-content/50">
                                    {formattedEventDate}
                                  </p>
                                )}
                                {item.excerpt && (
                                  <p className="text-xs text-base-content/50 line-clamp-1 mt-0.5">{item.excerpt}</p>
                                )}
                              </div>
                              <div className="mt-0.5 flex shrink-0 items-center gap-2">
                                {isPastEventResult(item) && (
                                  <SoftBadge color="primary" className="mx-0 px-2 py-0.5 text-[0.68rem]">
                                    Terminé
                                  </SoftBadge>
                                )}
                                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${KIND_BADGE[item.kind] ?? 'bg-base-200'}`}>
                                  {KIND_LABEL[item.kind] ?? item.kind}
                                </span>
                              </div>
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
              <p className="py-6 text-center text-sm text-base-content/50">
                Aucun résultat pour « {query} »
              </p>
            )}

            {!query.trim() && status === 'ready' && (
              <p className="py-6 text-center text-sm text-base-content/40">
                Tapez pour rechercher dans les articles, ressources et ateliers.
              </p>
            )}

            {status === 'error' && (
              <p className="py-6 text-center text-sm text-error">
                Impossible de charger l'index.
              </p>
            )}
          </div>
        </div>
      </dialog>
    </>
  )
}
