import { useEffect } from 'react'
import type { ProductDetailPageProps } from '@features/shop/ui/ProductDetailPage'
import { ProductDetailPage as LegacyProductDetailPage } from '@features/shop/ui/ProductDetailPage'
import { DeclarativeProductDetailPage } from '@features/shop/ui/DeclarativeProductDetailPage'
import { isTicketSalesProduct, TicketSalesPageRenderer } from '@features/shop/ui/TicketSalesPageRenderer'
import { hasDeclarativeConfigForProduct } from '@features/shop/content/productPageConfig'
import { RawFormationProductivitePage } from '@features/shop/ui/RawFormationProductivitePage'

export const ProductDetailSwitch = ({ product, onBack, setCatMessage }: ProductDetailPageProps) => {
  const useRawFormationMode = product.slug === 'formation-notion'
  const useTicketSalesMode = isTicketSalesProduct(product) && hasDeclarativeConfigForProduct(product)
  const useDeclarativeMode = hasDeclarativeConfigForProduct(product)

  useEffect(() => {
    if (useRawFormationMode) {
      setCatMessage('Prototype formation active ✨ Copie fidèle phase 1.', 2500)
      return
    }

    if (useTicketSalesMode) {
      setCatMessage('Sales page ticket active ✨ Contenu declaratif, rendu premium.', 2500)
      return
    }

    if (!useDeclarativeMode) return
    setCatMessage('Mode declaratif active ✨ Tu pourras modifier le contenu par cles.', 2500)
  }, [setCatMessage, useDeclarativeMode, useRawFormationMode, useTicketSalesMode])

  if (useRawFormationMode) {
    return <RawFormationProductivitePage />
  }

  if (useTicketSalesMode) {
    return <TicketSalesPageRenderer product={product} onBack={onBack} />
  }

  if (useDeclarativeMode) {
    return <DeclarativeProductDetailPage product={product} onBack={onBack} />
  }

  return <LegacyProductDetailPage product={product} onBack={onBack} setCatMessage={setCatMessage} />
}
