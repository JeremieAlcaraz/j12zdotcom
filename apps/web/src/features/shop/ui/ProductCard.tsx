import { useEffect, useRef, useState } from 'react'
import type { PastelProduct } from '@features/shop/model/pastel.types'
import { ArrowRight } from 'lucide-react'

export type ProductCardProps = {
  product: PastelProduct
  index: number
  onClick: (product: PastelProduct) => void
  onHoverStart: (product: PastelProduct) => void
  onHoverEnd: () => void
}

export const ProductCard = ({
  product,
  index,
  onClick,
  onHoverStart,
  onHoverEnd,
}: ProductCardProps) => {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const [tiltEnabled, setTiltEnabled] = useState(false)
  const typeLabel = product.type === 'service' ? 'Service' : 'Produit'

  const revealDelayMs = Math.min(index * 25, 300)

  const cacheRect = () => {
    if (!ref.current) return
    rectRef.current = ref.current.getBoundingClientRect()
  }

  const resetTilt = () => {
    if (!ref.current) return
    ref.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
  }

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = rectRef.current
    if (!rect || !ref.current) return
    const width = rect.width
    const height = rect.height
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    const rotateX = -yPct * 7
    const rotateY = xPct * 7
    ref.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
  }

  const handleMouseLeave = () => {
    rectRef.current = null
    resetTilt()
    onHoverEnd()
  }

  useEffect(() => {
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)')
    const update = () => setTiltEnabled(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return (
    <div
      className="shop-card-reveal h-full"
      style={{ animationDelay: `${revealDelayMs}ms` }}
    >
      <div
        ref={ref}
        onMouseMove={tiltEnabled ? handleMouseMove : undefined}
        onMouseEnter={() => {
          if (tiltEnabled) cacheRect()
          onHoverStart(product)
        }}
        onMouseLeave={handleMouseLeave}
        onClick={() => onClick(product)}
        data-hoverable="true"
        className="group relative flex h-full cursor-none flex-col overflow-visible rounded-3xl bg-white shadow-sm transition-[transform,box-shadow] duration-300 ease-out will-change-transform hover:shadow-2xl hover:shadow-indigo-200/50"
        style={{ transformStyle: tiltEnabled ? 'preserve-3d' : undefined }}
      >
        <div
          style={{ transform: tiltEnabled ? 'translateZ(20px)' : undefined }}
          className={`relative h-64 w-full overflow-hidden rounded-t-3xl ${product.gradient}`}
        >
          <div className="absolute inset-0 bg-white/10 transition-colors duration-500 group-hover:bg-transparent" />
          <div className="absolute top-4 left-4 rounded-full bg-white/80 px-3 py-1 text-xs font-medium uppercase tracking-wider text-gray-600 shadow-sm backdrop-blur-md">
            {typeLabel}
          </div>
        </div>

        <div
          className="flex flex-grow flex-col rounded-b-3xl bg-white p-6"
          style={{ transform: tiltEnabled ? 'translateZ(30px)' : undefined }}
        >
          <div className="mb-2 flex items-start justify-between">
            <h2 className="text-xl font-medium text-gray-900 transition-colors group-hover:text-indigo-600">
              {product.title}
            </h2>
          </div>

          <p className="mb-4 text-sm text-gray-500">{product.subtitle}</p>

          <div className="mt-auto flex items-center justify-between">
            <span className="font-semibold text-gray-900">{product.price}</span>

            <div className="flex h-8 w-8 translate-x-[-10px] items-center justify-center rounded-full bg-gray-50 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
              <ArrowRight className="h-4 w-4 text-gray-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
