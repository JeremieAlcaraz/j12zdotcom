import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { Heart, Eye } from 'lucide-react'
import type { ShopProduct } from '@features/shop/model/types'
import { HandDrawnArrow, HandDrawnUnderline } from '@features/events/ui/HandDrawnIcons'

type FeaturedScrollSectionProps = {
  products: ShopProduct[]
  onProductClick: (product: ShopProduct) => void
}

export const FeaturedScrollSection = ({ products, onProductClick }: FeaturedScrollSectionProps) => {
  const scrollRef = useRef<HTMLDivElement>(null)
  const { scrollXProgress } = useScroll({ container: scrollRef })
  const arrowOpacity = useTransform(scrollXProgress, [0, 0.15], [1, 0])

  if (products.length === 0) return null

  return (
    <section className="pt-16 pb-4 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 mb-6 flex items-end justify-between relative z-10">
        <div>
          <h2
            className="text-2xl md:text-3xl font-bold font-display mb-2 relative inline-block"
            style={{ color: 'var(--shop-text-primary)' }}
          >
            <span className="flex items-center gap-2">
              <Heart size={22} className="opacity-70" style={{ color: 'var(--shop-accent-main)' }} />
              Coups de cœur du moment
            </span>
            <div className="absolute -bottom-2 left-0 w-full" style={{ color: 'var(--shop-accent-main)' }}>
              <HandDrawnUnderline className="w-full h-2.5" />
            </div>
          </h2>
          <p className="mt-4 text-sm" style={{ color: 'var(--shop-text-muted)' }}>
            Une petite sélection choisie avec douceur, juste pour toi.
          </p>
        </div>
      </div>

      <div className="relative w-full">
        {/* Scroll indicator */}
        <motion.div
          style={{ opacity: arrowOpacity }}
          className="absolute right-12 -bottom-6 z-20 pointer-events-none hidden lg:block"
        >
          <div className="relative flex flex-col items-center">
            <HandDrawnArrow className="w-20 h-10 -scale-y-100 -rotate-12" style={{ color: 'var(--shop-text-subtle)' }} />
            <span className="text-xs mt-1 whitespace-nowrap" style={{ color: 'var(--shop-text-subtle)' }}>
              Glisse pour explorer
            </span>
          </div>
        </motion.div>

        <div
          ref={scrollRef}
          className="flex overflow-x-auto gap-5 px-6 pb-8 pt-4 snap-x snap-mandatory no-scrollbar"
        >
          {products.map((product, index) => (
            <motion.div
              key={product.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.08 }}
              className="flex-none w-[78vw] sm:w-[320px] snap-center"
            >
              <button
                className="shop-featured-card w-full text-left"
                onClick={() => onProductClick(product)}
                data-hoverable
              >
                <div className="shop-featured-card__img-wrap">
                  <img
                    src={product.cover}
                    alt=""
                    width={400}
                    height={240}
                    className="w-full h-full object-cover"
                  />
                  {product.isNew && (
                    <span className="shop-featured-card__badge">Nouveau</span>
                  )}
                </div>
                <div className="shop-featured-card__body">
                  <p className="shop-featured-card__category">{product.type === 'service' ? 'Service' : 'Produit'}</p>
                  <h3 className="shop-featured-card__title">{product.title}</h3>
                  <p className="shop-featured-card__price">{product.price}</p>
                  <div className="shop-featured-card__cta">
                    <Eye size={14} aria-hidden="true" />
                    <span>{product.ctaLabel ?? (product.type === 'service' ? 'Voir le service' : 'Voir le produit')}</span>
                  </div>
                </div>
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
