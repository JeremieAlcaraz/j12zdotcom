import type { ShopProduct } from '@features/shop/model/types'
import { ArrowRight } from 'lucide-react'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'

export type ProductCardProps = {
  product: ShopProduct
  index: number
  onClick: (product: ShopProduct) => void
  onHoverStart: (product: ShopProduct) => void
  onHoverEnd: () => void
}

export const ProductCard = ({
  product,
  index,
  onClick,
  onHoverStart,
  onHoverEnd,
}: ProductCardProps) => {
  const typeLabel = product.type === 'service' ? 'Service' : 'Produit'
  const revealDelayMs = Math.min(index * 25, 300)

  return (
    <InteractiveCardFrameReact
      interactionPreset="immersive"
      revealDelayMs={revealDelayMs}
      dataHoverable
      onClick={() => onClick(product)}
      onMouseEnter={() => onHoverStart(product)}
      onMouseLeave={onHoverEnd}
      className="shop-product-card group relative flex h-full cursor-none flex-col overflow-visible rounded-3xl border border-[var(--shop-border-subtle)] bg-[var(--shop-surface-1)]"
    >
      <div className="relative h-64 w-full overflow-hidden rounded-t-3xl">
        <img
          src={product.cover}
          alt={product.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-transparent" />
        <div
          className="absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wider shadow-sm backdrop-blur-md"
          style={{
            backgroundColor: 'var(--shop-label-bg)',
            color: 'var(--shop-label-text)',
          }}
        >
          {typeLabel}
        </div>
      </div>

      <div className="flex flex-grow flex-col rounded-b-3xl p-6" style={{ backgroundColor: 'var(--shop-surface-1)' }}>
        <div className="mb-2 flex items-start justify-between">
          <h2
            className="text-xl font-medium transition-colors"
            style={{ color: 'var(--shop-text-primary)' }}
          >
            {product.title}
          </h2>
        </div>

        <p className="mb-4 text-sm" style={{ color: 'var(--shop-text-muted)' }}>{product.subtitle}</p>

        <div className="mt-auto flex items-center justify-between">
          <span className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>{product.price}</span>

          <div
            className="flex h-8 w-8 translate-x-[-10px] items-center justify-center rounded-full opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
            style={{ backgroundColor: 'var(--shop-surface-2)' }}
          >
            <ArrowRight className="h-4 w-4" style={{ color: 'var(--shop-text-subtle)' }} />
          </div>
        </div>
      </div>
    </InteractiveCardFrameReact>
  )
}
