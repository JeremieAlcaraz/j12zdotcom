import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { ShopProductType } from '@features/shop/model/types'
import { Loader2, ShoppingBag, Sparkles } from 'lucide-react'
import { ProductCard } from '@features/shop/ui/ProductCard'
import { FeaturedScrollSection } from '@features/shop/ui/FeaturedScrollSection'
import type { ShopProduct } from '@features/shop/model/types'
import { SegmentedControl } from '@jeremie/ui/molecules/SegmentedControl'
import { HandDrawnUnderline } from '@features/events/ui/HandDrawnIcons'

export type ShopListingViewProps = {
  products: ShopProduct[]
  allProducts: ShopProduct[]
  shopTab: ShopProductType
  onShopTabChange: (tab: ShopProductType) => void
  onProductClick: (product: ShopProduct) => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

export const ShopListingView = ({ products, allProducts, shopTab, onShopTabChange, onProductClick, setCatMessage }: ShopListingViewProps) => {
  const featuredProducts = allProducts.filter((p) => p.featured)
  const regularProducts = products.filter((p) => !p.featured)

  const [visibleRows, setVisibleRows] = useState(4)
  const itemsPerRow = 3
  const visibleCount = visibleRows * itemsPerRow
  const visibleProducts = regularProducts.slice(0, visibleCount)
  const hasMore = visibleCount < regularProducts.length

  useEffect(() => {
    setVisibleRows(4)
  }, [shopTab])

  useEffect(() => {
    const timer = window.setTimeout(() => setCatMessage(null), 4000)
    return () => window.clearTimeout(timer)
  }, [setCatMessage])

  const loadMore = () => {
    setVisibleRows((prev) => prev + 2)
    setCatMessage('On ouvre encore quelques merveilles 🌸', 2000)
  }

  const handleHoverProduct = (product: ShopProduct) => {
    const phrases = [
      'Oh, quel joli choix 🌷',
      'C est tres apaisant 🍃',
      'Un de mes petits favoris ✨',
      'Ca irait merveilleusement bien ici 💫',
      'Pure douceur visuelle 🌸',
      'Miaou, superbe selection 🐾',
      'Un grand classique tout doux 🤍',
      'Quelle belle palette pastel 🎨',
    ]
    const phraseIndex = product.id.length % phrases.length
    const phrase = phrases[phraseIndex] ?? phrases[0]
    setCatMessage(phrase)
  }

  const handleHoverEnd = () => {
    setCatMessage(null)
  }

  return (
    <div className="pb-24">
      {featuredProducts.length > 0 && (
        <FeaturedScrollSection products={featuredProducts} onProductClick={onProductClick} />
      )}

      <header className="shop-hero-reveal px-6 pt-12 pb-8 mx-auto max-w-7xl flex flex-wrap items-end justify-between gap-4 md:gap-6">
        <div className="min-w-0 flex-1">
          <h1
            className="text-4xl md:text-5xl font-bold font-display mb-2 relative inline-block max-w-full"
            style={{ color: 'var(--shop-text-primary)' }}
          >
            Essentiels choisis avec douceur
            <div className="absolute -bottom-2 left-0 w-full" style={{ color: 'var(--shop-accent-main)' }}>
              <HandDrawnUnderline className="w-full h-3" />
            </div>
          </h1>
          <p className="mt-4 max-w-md" style={{ color: 'var(--shop-text-muted)' }}>
            Explore un univers apaisant. Survole pour ressentir, clique pour découvrir.
          </p>
        </div>
        <div className="shrink-0">
          <SegmentedControl
            value={shopTab}
            onChange={onShopTabChange}
            options={[
              { value: 'product', label: 'Produits', icon: <ShoppingBag className="h-4 w-4" /> },
              { value: 'service', label: 'Services', icon: <Sparkles className="h-4 w-4" />, activeColor: 'var(--shop-accent-main)' },
            ]}
            containerStyle={{
              backgroundColor: 'var(--shop-surface-1)',
              borderColor: 'var(--shop-border-subtle)',
            }}
            inactiveColor="var(--shop-text-muted)"
          />
        </div>
      </header>

      <main className="relative mx-auto max-w-7xl px-6 overflow-visible">
        <AnimatePresence mode="wait">
          <motion.div
            key={shopTab}
            initial="hidden"
            animate="visible"
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.06 } },
            }}
          >
            <div className="columns-1 md:columns-2 xl:columns-3 gap-6 [column-fill:balance] overflow-visible">
              {visibleProducts.map((product) => (
                <motion.div
                  key={product.id}
                  className="break-inside-avoid mb-6"
                  variants={{
                    hidden: { opacity: 0, y: 22 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
                  }}
                >
                  <ProductCard
                    product={product}
                    onClick={onProductClick}
                    onHoverStart={handleHoverProduct}
                    onHoverEnd={handleHoverEnd}
                  />
                </motion.div>
              ))}
            </div>

            {hasMore && (
              <div className="mt-24 flex justify-center">
                <button
                  onClick={loadMore}
                  data-hoverable="true"
                  className="group relative flex cursor-none items-center gap-2 rounded-full border px-8 py-4 font-medium shadow-sm backdrop-blur-sm transition-all active:scale-95 hover:opacity-90 hover:shadow-lg"
                  style={{
                    borderColor: 'var(--shop-border-subtle)',
                    backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
                    color: 'var(--shop-text-primary)',
                  }}
                >
                  <span>Voir plus de douceurs</span>
                  <Loader2
                    className="absolute right-3 h-4 w-4 animate-spin opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ color: 'var(--shop-text-subtle)' }}
                  />
                </button>
              </div>
            )}

            {!hasMore && (
              <div className="mt-20 text-center text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
                Tu as decouvert toute l inspiration disponible 🫶
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  )
}
