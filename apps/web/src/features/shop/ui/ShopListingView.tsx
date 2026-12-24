import { useEffect } from 'react'
import { ArrowDown, ArrowRight } from 'lucide-react'
import FaqAccordionIsland from '@shared/ui/faq/islands/FaqAccordionIsland'
import { HandDrawnUnderline } from '@features/events/ui/HandDrawnIcons'
import { DISCOVERY_CALL_URL, SHOP_FAQ } from '@features/shop/content/notionOffers'
import { groupProductsByEntry } from '@features/shop/model/shopEntries'
import type { ShopProduct } from '@features/shop/model/types'
import { FeaturedScrollSection } from '@features/shop/ui/FeaturedScrollSection'
import { NotionOffersComparison } from '@features/shop/ui/NotionOffersComparison'
import { ProductCard } from '@features/shop/ui/ProductCard'

// En dessous, le carrousel ne ferait que répéter les cartes affichées juste après.
const MIN_PRODUCTS_FOR_FEATURED = 7

const HOVER_PHRASES = [
  'Oh, quel joli choix 🌷',
  'C’est très apaisant 🍃',
  'Un de mes petits favoris ✨',
  'Ça irait merveilleusement bien ici 💫',
  'Pure douceur visuelle 🌸',
  'Miaou, superbe sélection 🐾',
  'Un grand classique tout doux 🤍',
  'Quelle belle palette pastel 🎨',
] as const

export type ShopListingViewProps = {
  products: ShopProduct[]
  onProductClick: (product: ShopProduct) => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

export const ShopListingView = ({ products, onProductClick, setCatMessage }: ShopListingViewProps) => {
  const groups = groupProductsByEntry(products)
  const featuredProducts = products.length >= MIN_PRODUCTS_FOR_FEATURED ? products.filter((p) => p.featured) : []

  useEffect(() => {
    const timer = window.setTimeout(() => setCatMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [setCatMessage])

  const handleHoverProduct = (product: ShopProduct) => {
    setCatMessage(HOVER_PHRASES[product.id.length % HOVER_PHRASES.length] ?? HOVER_PHRASES[0])
  }

  return (
    <div className="pb-24">
      <header className="shop-hero-reveal mx-auto max-w-7xl px-6 pt-12">
        <h1
          className="max-w-4xl text-4xl font-bold font-display md:text-5xl"
          style={{ color: 'var(--shop-text-primary)' }}
        >
          Formations, intégration et templates{' '}
          <span className="relative inline-block whitespace-nowrap">
            Notion &amp; IA
            <span className="absolute -bottom-2 left-0 block w-full" style={{ color: 'var(--shop-accent-main)' }} aria-hidden="true">
              <HandDrawnUnderline className="h-3 w-full" />
            </span>
          </span>
        </h1>
        <p className="mt-6 max-w-xl text-lg" style={{ color: 'var(--shop-text-muted)' }}>
          Pour apprendre, déléguer ou t’équiper, à ton rythme.
        </p>

        <nav aria-label="Choisir une entrée" className="shop-entries">
          {groups.map(({ entry }) => (
            <a key={entry.id} href={`#${entry.id}`} className="shop-entry">
              <span>
                <span className="shop-entry__title">{entry.title}</span>
                <span className="shop-entry__teaser">{entry.teaser}</span>
              </span>
              <ArrowDown size={20} aria-hidden="true" />
            </a>
          ))}
        </nav>
      </header>

      {featuredProducts.length > 0 && (
        <FeaturedScrollSection products={featuredProducts} onProductClick={onProductClick} />
      )}

      {groups.map(({ entry, products: entryProducts }) => (
        <section
          key={entry.id}
          id={entry.id}
          className="shop-section shop-group mx-auto max-w-7xl px-6"
          aria-labelledby={`${entry.id}-titre`}
        >
          <div className="shop-group__intro">
            <h2 id={`${entry.id}-titre`} className="shop-section__title">{entry.title}</h2>
            <p className="shop-section__text">{entry.description}</p>
          </div>
          <div className="shop-group__cards">
            {entryProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={onProductClick}
                onHoverStart={handleHoverProduct}
                onHoverEnd={() => setCatMessage(null)}
              />
            ))}
          </div>
        </section>
      ))}

      <NotionOffersComparison products={products} onProductClick={onProductClick} />

      <div className="shop-section mx-auto max-w-4xl px-6">
        <FaqAccordionIsland title="Questions fréquentes" items={SHOP_FAQ} withJsonLd />
      </div>

      <section className="shop-section mx-auto max-w-7xl px-6" aria-labelledby="appel-titre">
        <div className="shop-call">
          <div>
            <h2 id="appel-titre" className="shop-section__title">Tu ne sais pas par où commencer ?</h2>
            <p className="shop-section__text">On en parle pendant 20 minutes, sans engagement.</p>
          </div>
          <a href={DISCOVERY_CALL_URL} className="shop-call__button" target="_blank" rel="noopener noreferrer">
            Réserver un appel découverte
            <ArrowRight size={18} aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  )
}
