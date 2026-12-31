import { useEffect } from 'react'
import { navigate } from 'astro:transitions/client'
import { shopReturnHref } from '@features/shop/lib/shopReturn'
import { ProductDetailSwitch } from '@features/shop/ui/ProductDetailSwitch'
import type { ShopProduct } from '@features/shop/model/types'

export const ShopExperience = ({ product }: { product: ShopProduct }) => {
  useEffect(() => {
    // Defensive reset: prevents persisted horizontal offset from making the page look off-center.
    window.scrollTo({ left: 0, top: window.scrollY, behavior: 'auto' })
    document.documentElement.scrollLeft = 0
    document.body.scrollLeft = 0
  }, [])

  return (
    <div className="relative z-10">
      <ProductDetailSwitch product={product} onBack={() => void navigate(shopReturnHref(product.slug))} />
    </div>
  )
}

export default ShopExperience
