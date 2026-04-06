import { Suspense, lazy, useEffect } from 'react'
import type { ShopProduct } from '@features/shop/model/types'
import { useShopExperienceState } from '@features/shop/presentation/useShopExperienceState'
import { ShopListingView } from '@features/shop/ui/ShopListingView'

const ProductDetailPage = lazy(async () => {
  const module = await import('@features/shop/ui/ProductDetailSwitch')
  return { default: module.ProductDetailSwitch }
})

export type ShopExperienceProps = {
  products: ShopProduct[]
  initialSlug?: string | null
  syncUrl?: boolean
  listingPath?: string
  detailPathBase?: string
}

export const ShopExperience = ({
  products,
  initialSlug = null,
  syncUrl = true,
  listingPath = '/shop',
  detailPathBase = '/shop',
}: ShopExperienceProps) => {
  useEffect(() => {
    // Defensive reset: prevents persisted horizontal offset from making the page look off-center.
    window.scrollTo({ left: 0, top: window.scrollY, behavior: 'auto' })
    document.documentElement.scrollLeft = 0
    document.body.scrollLeft = 0
  }, [])

  const { selectedProduct, filteredProducts, shopTab, setShopTab, setCatMessage, openProduct, backToListing } = useShopExperienceState({
    products,
    initialSlug,
    syncUrl,
    listingPath,
    detailPathBase,
  })

  return (
    <div className="relative z-10">
      {!selectedProduct ? (
        <ShopListingView products={filteredProducts} allProducts={products} shopTab={shopTab} onShopTabChange={setShopTab} onProductClick={openProduct} setCatMessage={setCatMessage} />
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
            onBack={backToListing}
            setCatMessage={setCatMessage}
          />
        </Suspense>
      )}
    </div>
  )
}

export default ShopExperience
