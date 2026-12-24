import type { MouseEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { NOTION_OFFERS } from '@features/shop/content/notionOffers'
import type { ShopProduct } from '@features/shop/model/types'

type NotionOffersComparisonProps = {
  products: ShopProduct[]
  onProductClick: (product: ShopProduct) => void
}

export const NotionOffersComparison = ({ products, onProductClick }: NotionOffersComparisonProps) => {
  // Une ligne dont la fiche n'est pas publiée mènerait à une redirection : on ne l'affiche pas.
  const rows = NOTION_OFFERS.flatMap((offer) => {
    const product = products.find((candidate) => candidate.slug === offer.slug)
    return product ? [{ offer, product }] : []
  })

  if (rows.length < 2) return null

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, product: ShopProduct) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onProductClick(product)
  }

  return (
    <section id="comparer" className="shop-section mx-auto max-w-7xl px-6" aria-labelledby="comparer-titre">
      <h2 id="comparer-titre" className="shop-section__title">Comparer les offres Notion</h2>
      <p className="shop-section__text">Quatre façons d’avancer, selon le temps que tu veux y consacrer.</p>
      <ul className="shop-compare">
        {rows.map(({ offer, product }) => (
          <li key={offer.id} className="shop-compare__row">
            <a href={`/shop/${product.slug}`} className="shop-compare__link" onClick={(event) => handleClick(event, product)}>
              <span className="shop-compare__name">{offer.name}</span>
              <span className="shop-compare__goal">{offer.goal}</span>
              <span className="shop-compare__format">{offer.format}</span>
              <span className="shop-compare__price">{offer.price}</span>
              <ArrowRight className="shop-compare__arrow" size={18} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
