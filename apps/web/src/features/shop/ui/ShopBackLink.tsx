import { useEffect, useState } from 'react'
import { shopReturnHref } from '@features/shop/lib/shopReturn'

/** Même lien de retour que les fiches template (ShopProductSheet.astro). */
export const ShopBackLink = ({ className = '' }: { className?: string }) => {
  const [href, setHref] = useState('/shop')

  useEffect(() => {
    const previous = shopReturnHref()
    if (previous.startsWith('/shop')) setHref(previous)
  }, [])

  return (
    <a
      href={href}
      className={`inline-flex min-h-11 w-fit items-center gap-2 text-base font-semibold underline-offset-4 hover:underline ${className}`}
      style={{ color: 'var(--ds-text)' }}
    >
      <span aria-hidden="true">←</span>
      Retour à la boutique
    </a>
  )
}
