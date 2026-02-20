import { Suspense, lazy, useCallback, useEffect, useMemo, useState } from 'react'
import type { PastelProduct } from '@features/shop/model/pastel.types'
import { clearCatMessage, dispatchCatMessage } from '@features/shop/lib/catBus'
import { ShopPage } from '@features/shop/ui/ShopPage'

const ProductDetailPage = lazy(async () => {
  const module = await import('@features/shop/ui/ProductDetailPage')
  return { default: module.ProductDetailPage }
})

export type ShopExperienceProps = {
  products: PastelProduct[]
  initialSlug?: string | null
  syncUrl?: boolean
  listingPath?: string
  detailPathBase?: string
}

export const ShopExperience = ({
  products,
  initialSlug = null,
  syncUrl = true,
  listingPath = '/equipment',
  detailPathBase = '/equipment',
}: ShopExperienceProps) => {
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialSlug)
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
    ;(
      document as Document & {
        startViewTransition: (callback: () => void) => unknown
      }
    ).startViewTransition(update)
  }, [])

  useEffect(() => {
    setSelectedSlug(initialSlug)
  }, [initialSlug])

  const selectedProduct = useMemo(
    () => (selectedSlug ? products.find((product) => product.slug === selectedSlug) ?? null : null),
    [products, selectedSlug]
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
    dispatchCatMessage("Bienvenue 🌸 Moi c'est Purr, ton petit curateur.", 4000)
  }, [])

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

  const handleProductClick = (product: PastelProduct) => {
    runViewTransition(() => {
      setSelectedSlug(product.slug)
      pushUrl(`${detailPathBase}/${encodeURIComponent(product.slug)}`)
      dispatchCatMessage('Ohhh, tres joli choix ✨', 2000)
    })
  }

  const handleBack = () => {
    runViewTransition(() => {
      setSelectedSlug(null)
      pushUrl(listingPath)
      dispatchCatMessage('On revient a la collection, tout doux 🌷', 2000)
    })
  }

  return (
    <div className="relative z-10">
      {!selectedProduct ? (
        <ShopPage products={products} onProductClick={handleProductClick} setCatMessage={setCatMessage} />
      ) : (
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center text-sm tracking-wide text-gray-400">
              Chargement des details... 🌙
            </div>
          }
        >
          <ProductDetailPage
            product={selectedProduct}
            onBack={handleBack}
            setCatMessage={setCatMessage}
          />
        </Suspense>
      )}
    </div>
  )
}

export default ShopExperience
