import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ShopProduct, ShopProductType } from '@features/shop/model/types'
import { clearCatMessage, dispatchCatMessage } from '@features/shop/lib/catBus'

type UseShopExperienceStateParams = {
  products: ShopProduct[]
  initialSlug?: string | null
  syncUrl?: boolean
  listingPath?: string
  detailPathBase?: string
}

export const useShopExperienceState = ({
  products,
  initialSlug = null,
  syncUrl = true,
  listingPath = '/shop',
  detailPathBase = '/shop',
}: UseShopExperienceStateParams) => {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug)
  const [shopTab, setShopTab] = useState<ShopProductType>('product')

  const runViewTransition = useCallback((update: () => void) => {
    if (typeof document === 'undefined' || typeof window === 'undefined') {
      update()
      return
    }
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const hasViewTransition = 'startViewTransition' in document
    if (!hasViewTransition || prefersReducedMotion) {
      update()
      return
    }
    try {
      const transition = (
        document as Document & {
          startViewTransition: (callback: () => void) => {
            ready?: Promise<unknown>
            updateCallbackDone?: Promise<unknown>
            finished?: Promise<unknown>
          }
        }
      ).startViewTransition(update)

      // Browser view transitions can be aborted by rapid navigation or an
      // invalid document state. Those aborts are cosmetic; keep them from
      // surfacing as uncaught promise rejections in the console.
      transition.ready?.catch(() => undefined)
      transition.updateCallbackDone?.catch(() => undefined)
      transition.finished?.catch(() => undefined)
    } catch {
      update()
    }
  }, [])

  useEffect(() => {
    setSelectedSlug(initialSlug)
  }, [initialSlug])

  const selectedProduct = useMemo(
    () => (selectedSlug ? products.find((product) => product.slug === selectedSlug) ?? null : null),
    [products, selectedSlug]
  )

  const filteredProducts = useMemo(
    () => products.filter((p) => p.type === shopTab),
    [products, shopTab]
  )

  const isKnownSlug = useCallback(
    (slug: string | null) => {
      if (!slug) return false
      return products.some((product) => product.slug === slug)
    },
    [products]
  )

  const parseSlugFromPath = useCallback(
    (pathname: string): string | null => {
      const prefix = `${detailPathBase}/`
      if (!pathname.startsWith(prefix)) return null
      const rawSlug = pathname.slice(prefix.length).replace(/\/$/, '')
      return rawSlug.length > 0 ? decodeURIComponent(rawSlug) : null
    },
    [detailPathBase]
  )

  const pushUrl = useCallback(
    (nextPath: string) => {
      if (!syncUrl || typeof window === 'undefined') return
      if (window.location.pathname === nextPath) return
      window.history.pushState({}, '', nextPath)
    },
    [syncUrl]
  )

  const setCatMessage = useCallback((msg: string | null, durationMs = 0) => {
    if (msg === null) {
      clearCatMessage()
      return
    }
    dispatchCatMessage(msg, durationMs)
  }, [])

  useEffect(() => {
    if (initialSlug) return
    dispatchCatMessage("Bienvenue 🌸 Moi c'est Purr, ton petit curateur.", 4000)
  }, [initialSlug])

  useEffect(() => {
    if (!syncUrl) return

    const handlePopstate = () => {
      const slugFromPath = parseSlugFromPath(window.location.pathname)
      runViewTransition(() => {
        setSelectedSlug(isKnownSlug(slugFromPath) ? slugFromPath : null)
      })
    }

    const slugFromCurrentPath = parseSlugFromPath(window.location.pathname)
    if (isKnownSlug(slugFromCurrentPath)) {
      runViewTransition(() => {
        setSelectedSlug(slugFromCurrentPath)
      })
    } else if (window.location.pathname === listingPath) {
      runViewTransition(() => {
        setSelectedSlug(null)
      })
    }

    window.addEventListener('popstate', handlePopstate)
    return () => window.removeEventListener('popstate', handlePopstate)
  }, [isKnownSlug, listingPath, parseSlugFromPath, runViewTransition, syncUrl])

  const openProduct = useCallback(
    (product: ShopProduct) => {
      runViewTransition(() => {
        setSelectedSlug(product.slug)
        pushUrl(`${detailPathBase}/${encodeURIComponent(product.slug)}`)
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
          document.documentElement.scrollTop = 0
          document.body.scrollTop = 0
        }
        dispatchCatMessage('Ohhh, tres joli choix ✨', 2000)
      })
    },
    [detailPathBase, pushUrl, runViewTransition]
  )

  const backToListing = useCallback(() => {
    runViewTransition(() => {
      setSelectedSlug(null)
      pushUrl(listingPath)
      dispatchCatMessage('On revient a la collection, tout doux 🌷', 2000)
    })
  }, [listingPath, pushUrl, runViewTransition])

  return {
    selectedProduct,
    filteredProducts,
    shopTab,
    setShopTab,
    setCatMessage,
    openProduct,
    backToListing,
  }
}
