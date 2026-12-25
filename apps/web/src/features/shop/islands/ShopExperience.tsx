import { Suspense, lazy, useCallback, useEffect } from 'react'
import { navigate } from 'astro:transitions/client'
import { clearCatMessage, dispatchCatMessage } from '@features/shop/lib/catBus'
import { shopReturnHref } from '@features/shop/lib/shopReturn'
import type { ShopProduct } from '@features/shop/model/types'

const ProductDetailPage = lazy(async () => {
  const module = await import('@features/shop/ui/ProductDetailSwitch')
  return { default: module.ProductDetailSwitch }
})

const backToShop = () => void navigate(shopReturnHref())

export const ShopExperience = ({ product }: { product: ShopProduct }) => {
  useEffect(() => {
    // Defensive reset: prevents persisted horizontal offset from making the page look off-center.
    window.scrollTo({ left: 0, top: window.scrollY, behavior: 'auto' })
    document.documentElement.scrollLeft = 0
    document.body.scrollLeft = 0
  }, [])

  const setCatMessage = useCallback((msg: string | null, durationMs = 0) => {
    if (msg === null) clearCatMessage()
    else dispatchCatMessage(msg, durationMs)
  }, [])

  return (
    <div className="relative z-10">
      <Suspense
        fallback={
          <div className="flex min-h-screen items-center justify-center text-sm tracking-wide text-gray-400">
            Chargement des détails... 🌙
          </div>
        }
      >
        <ProductDetailPage product={product} onBack={backToShop} setCatMessage={setCatMessage} />
      </Suspense>
    </div>
  )
}

export default ShopExperience
