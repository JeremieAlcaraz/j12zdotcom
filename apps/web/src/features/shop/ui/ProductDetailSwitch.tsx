import type { ProductDetailPageProps } from '@features/shop/ui/ProductDetailPage'
import { ProductDetailPage as LegacyProductDetailPage } from '@features/shop/ui/ProductDetailPage'
import { DeclarativeProductDetailPage } from '@features/shop/ui/DeclarativeProductDetailPage'
import { isTicketSalesProduct, TicketSalesPageRenderer } from '@features/shop/ui/TicketSalesPageRenderer'
import { hasDeclarativeConfigForProduct } from '@features/shop/content/productPageConfig'

export const ProductDetailSwitch = ({ product, onBack, setCatMessage }: ProductDetailPageProps) => {
  const useTicketSalesMode = isTicketSalesProduct(product) && hasDeclarativeConfigForProduct(product)
  const useDeclarativeMode = hasDeclarativeConfigForProduct(product)

  if (useTicketSalesMode) {
    return <TicketSalesPageRenderer product={product} onBack={onBack} />
  }

  if (useDeclarativeMode) {
    return <DeclarativeProductDetailPage product={product} onBack={onBack} />
  }

  return <LegacyProductDetailPage product={product} onBack={onBack} setCatMessage={setCatMessage} />
}
