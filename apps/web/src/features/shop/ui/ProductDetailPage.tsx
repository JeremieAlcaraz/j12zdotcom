import { useEffect, useRef, useState } from 'react'
import type { PastelProduct } from '@features/shop/model/pastel.types'
import { Heart, Layers, MoveRight, Play, ShieldCheck, X, Zap } from 'lucide-react'
import { ParticleButton } from '@features/shop/ui/ParticleButton'
import { StatBar } from '@features/shop/ui/StatBar'

export type ProductDetailPageProps = {
  product: PastelProduct
  onBack: () => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

type MediaSlideContent = {
  type: 'Main' | 'Detail' | 'Context' | 'Video' | 'End'
  bg: string
  text: string
}

type CardItemProps = {
  index: number
  isTop: boolean
  content: MediaSlideContent
  onRemove: () => void
  total: number
}

const CardItem = ({ index, isTop, content, onRemove, total }: CardItemProps) => {
  const pointerIdRef = useRef<number | null>(null)
  const startXRef = useRef(0)
  const [dragX, setDragX] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [exitingDir, setExitingDir] = useState<1 | -1 | null>(null)

  const stackOffset = total - 1 - index
  const baseRotate = stackOffset * -2
  const baseScale = 1 - stackOffset * 0.05
  const baseY = stackOffset * 10

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || exitingDir !== null) return
    pointerIdRef.current = event.pointerId
    startXRef.current = event.clientX
    setDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || pointerIdRef.current !== event.pointerId || exitingDir !== null) return
    setDragX(event.clientX - startXRef.current)
  }

  const finishDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isTop || pointerIdRef.current !== event.pointerId || exitingDir !== null) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    pointerIdRef.current = null
    setDragging(false)

    if (Math.abs(dragX) > 100) {
      const direction = dragX > 0 ? 1 : -1
      setExitingDir(direction)
      setDragX(direction * 500)
      return
    }
    setDragX(0)
  }

  const transform = exitingDir
    ? `translate(${dragX}px, ${baseY}px) rotate(${exitingDir * 25}deg) scale(${baseScale})`
    : `translate(${isTop ? dragX : 0}px, ${baseY}px) rotate(${isTop ? dragX / 12 : baseRotate}deg) scale(${baseScale})`

  return (
    <div
      role={isTop ? 'button' : undefined}
      tabIndex={isTop ? 0 : -1}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onTransitionEnd={() => {
        if (exitingDir !== null) onRemove()
      }}
      className="absolute inset-0 overflow-hidden rounded-[2.5rem] border border-white/20 bg-white shadow-2xl"
      style={{
        zIndex: index,
        transform,
        opacity: exitingDir ? 0 : 1,
        transition: dragging ? 'none' : 'transform 220ms ease, opacity 220ms ease',
        cursor: isTop ? (dragging ? 'grabbing' : 'grab') : 'default',
        touchAction: isTop ? 'none' : 'auto',
      }}
    >
      <div className={`relative flex h-full w-full flex-col justify-between p-8 ${content.bg}`}>
        {content.type === 'Video' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/20 backdrop-blur-md">
              <Play className="ml-1 h-6 w-6 text-white" fill="currentColor" />
            </div>
            <span className="absolute bottom-8 left-8 text-xs font-mono text-white/50">
              {content.text}
            </span>
          </div>
        ) : (
          <>
            <div className="absolute top-1/2 left-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/20 blur-3xl" />
            <div className="relative z-10 h-full w-full rounded-[2rem] border border-white/20">
              <div className="absolute top-4 left-4 rounded bg-black/5 px-2 py-1 font-mono text-xs text-white/50">
                {content.text}
              </div>
              <div className="absolute right-4 bottom-4 font-mono text-xs text-white/50">
                {index + 1} / 4
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

const MediaDeck = ({
  product,
  setCatMessage,
}: {
  product: PastelProduct
  setCatMessage: (msg: string) => void
}) => {
  const [cards, setCards] = useState([0, 1, 2, 3])
  const resetTimerRef = useRef<number | null>(null)

  const getSlideContent = (index: number): MediaSlideContent => {
    if (index === 0) return { type: 'Main', bg: product.gradient, text: 'FIG A. Main View' }
    if (index === 1) return { type: 'Detail', bg: 'bg-gray-100', text: 'FIG B. Texture Detail' }
    if (index === 2)
      return { type: 'Context', bg: product.gradient, text: 'FIG C. In Situ' }
    if (index === 3) return { type: 'Video', bg: 'bg-black', text: 'FIG D. Motion Preview' }
    return { type: 'End', bg: 'bg-white', text: 'End of Deck' }
  }

  const removeCard = () => {
    setCards((prev) => {
      const next = [...prev]
      next.pop()
      if (next.length === 0) {
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current)
        }
        resetTimerRef.current = window.setTimeout(() => {
          setCards([0, 1, 2, 3])
          resetTimerRef.current = null
        }, 500)
        return []
      }
      return next
    })
    setCatMessage('Swiping through the archives...')
  }

  useEffect(
    () => () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current)
      }
    },
    []
  )

  return (
    <div className="perspective-1000 relative h-[400px] w-[300px] md:h-[550px] md:w-[400px]">
      {cards.map((cardIndex, index) => {
        const isTop = index === cards.length - 1
        const content = getSlideContent(cardIndex)

        return (
          <CardItem
            key={`${cardIndex}-${index}`}
            index={index}
            isTop={isTop}
            content={content}
            onRemove={removeCard}
            total={cards.length}
          />
        )
      })}

      {cards.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center rounded-[2.5rem] border-2 border-dashed border-gray-200 text-sm tracking-widest text-gray-400 uppercase">
          Reloading Deck...
        </div>
      )}

      <div className="absolute -bottom-12 left-0 right-0 flex justify-center gap-2 text-xs tracking-widest text-gray-400 uppercase">
        <MoveRight className="h-4 w-4 animate-pulse" />
        Swipe to explore gallery
      </div>
    </div>
  )
}

export const ProductDetailPage = ({ product, onBack, setCatMessage }: ProductDetailPageProps) => {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    setCatMessage('Welcome to the lab. Swipe the cards to inspect.')
  }, [setCatMessage])

  useEffect(() => {
    setEntered(false)
    const frame = window.requestAnimationFrame(() => setEntered(true))
    return () => window.cancelAnimationFrame(frame)
  }, [product.id])

  const seed = product.id.length + product.title.length
  const stat1 = 70 + (seed % 30)
  const stat2 = 60 + ((seed * 2) % 40)
  const stat3 = 85 + ((seed * 3) % 15)

  const revealStyle = (delayMs: number, fromTransform: string, durationMs = 420) => ({
    opacity: entered ? 1 : 0,
    transform: entered ? 'translate3d(0,0,0) scale(1)' : fromTransform,
    transition: `opacity ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms`,
  })

  return (
    <div
      className="no-scrollbar fixed inset-0 z-50 overflow-y-auto bg-[#FDFBF7] cursor-none"
      style={revealStyle(0, 'translate3d(0, 10px, 0) scale(0.995)', 360)}
    >
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute top-0 left-1/2 h-full w-[1px] -translate-x-1/2 bg-gray-200/50" />
      </div>

      <button
        onClick={onBack}
        data-hoverable="true"
        className="fixed top-8 right-8 z-[60] cursor-none rounded-full border border-gray-200 bg-white/80 p-4 shadow-sm backdrop-blur-md transition-transform duration-500 hover:rotate-90"
        style={revealStyle(120, 'translate3d(0, -10px, 0) scale(0.92)', 360)}
      >
        <X className="h-6 w-6 text-gray-400" />
      </button>

      <section className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-between gap-12 px-6 py-20 md:flex-row">
        <div
          className="relative z-10 order-2 flex w-full flex-col items-start space-y-8 md:order-1 md:w-1/3"
          style={revealStyle(140, 'translate3d(-28px, 0, 0) scale(0.98)')}
        >
          <div>
            <div className="mb-4 inline-block rounded-full bg-gray-100 px-3 py-1 text-xs font-bold tracking-widest text-gray-500 uppercase">
              {product.type}
            </div>
            <h1 className="mb-2 text-5xl leading-tight font-bold text-gray-900 md:text-7xl">
              {product.title}
            </h1>
            <p className="text-xl font-light text-gray-400">{product.subtitle}</p>
          </div>

          <div className="text-4xl font-medium text-gray-900">{product.price}</div>

          <div className="mt-12 hidden items-center gap-2 text-xs font-medium tracking-widest text-gray-400 uppercase md:flex">
            <div className="h-8 w-1 rounded-full bg-gradient-to-b from-gray-400 to-transparent" />
            Scroll for details
          </div>
        </div>

        <div
          className="relative z-20 order-1 flex h-[450px] w-full items-center justify-center md:order-2 md:w-1/3 md:h-auto"
          style={revealStyle(200, 'translate3d(0, 16px, 0) scale(0.94)', 460)}
        >
          <MediaDeck product={product} setCatMessage={setCatMessage} />
        </div>

        <div
          className="relative z-10 order-3 flex w-full flex-col space-y-8 md:w-1/3"
          style={revealStyle(240, 'translate3d(28px, 0, 0) scale(0.98)')}
        >
          <div className="rounded-3xl border border-gray-100 bg-white/80 p-8 shadow-xl shadow-gray-100/50 backdrop-blur-sm">
            <div className="mb-6 flex items-center gap-2">
              <Layers className="h-5 w-5 text-indigo-500" />
              <span className="text-sm font-bold tracking-widest text-gray-900 uppercase">
                Composition
              </span>
            </div>
            <StatBar label="Aesthetics" value={stat1} color="bg-rose-400" delay={0.4} />
            <StatBar label="Durability" value={stat2} color="bg-indigo-400" delay={0.5} />
            <StatBar label="Uniqueness" value={stat3} color="bg-amber-400" delay={0.6} />
          </div>

          <ParticleButton
            onClick={() => setCatMessage('Excellent decision.')}
            className="flex w-full items-center justify-center gap-3 rounded-2xl bg-gray-900 py-6 text-lg font-bold tracking-widest text-white uppercase shadow-xl shadow-gray-200 hover:bg-gray-800"
          >
            <span>{product.type === 'service' ? 'Book Now' : 'Add to Cart'}</span>
          </ParticleButton>
        </div>
      </section>

      <section
        className="relative z-10 rounded-t-[4rem] bg-white py-24 shadow-[0_-20px_40px_rgba(0,0,0,0.02)]"
        style={revealStyle(280, 'translate3d(0, 26px, 0) scale(0.995)', 460)}
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-16 md:grid-cols-2">
            <div>
              <span className="mb-2 block text-sm font-bold tracking-widest text-indigo-500 uppercase">
                The Concept
              </span>
              <h2 className="mb-8 text-4xl font-bold text-gray-900 md:text-5xl">
                Crafted for the modern sanctuary.
              </h2>
              <div className="space-y-6 text-lg leading-relaxed text-gray-600">
                <p>
                  Every curve and hue is intentional. In a world of noise, this object serves as
                  an anchor of silence and beauty. We worked with artisans who understand that
                  imperfection is the soul of perfection.
                </p>
                <p>
                  Whether placed in a bustling studio or a quiet living room, it adapts, reflects,
                  and enhances the atmosphere around it.
                </p>
              </div>
            </div>

            <div className="group relative cursor-none" data-hoverable="true">
              <div className="relative aspect-video overflow-hidden rounded-3xl bg-gray-100 shadow-lg">
                <div className={`absolute inset-0 opacity-30 ${product.gradient}`} />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white shadow-lg transition-transform duration-300 group-hover:scale-110">
                    <Play className="ml-1 h-8 w-8 text-gray-900" fill="currentColor" />
                  </div>
                </div>
              </div>
              <div className="absolute -right-6 -bottom-6 -z-10 h-24 w-24 rounded-full bg-indigo-100" />
              <div className="absolute -top-6 -left-6 -z-10 h-32 w-32 rounded-full bg-rose-50" />
            </div>
          </div>
        </div>
      </section>

      <section
        className="relative z-10 bg-[#F8F7F4] py-24"
        style={revealStyle(340, 'translate3d(0, 26px, 0) scale(0.995)', 460)}
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <span className="text-sm font-bold tracking-widest text-gray-400 uppercase">
              Specification
            </span>
            <h2 className="mt-2 text-3xl font-bold text-gray-900 md:text-4xl">Data & Dimensions</h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-colors hover:border-indigo-100">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                <Layers size={20} />
              </div>
              <h3 className="mb-4 text-lg font-bold text-gray-900">Materiality</h3>
              <ul className="space-y-3 text-gray-600">
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span>Core</span> <span className="font-medium text-gray-900">Sustainable Resin</span>
                </li>
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span>Finish</span>{' '}
                  <span className="font-medium text-gray-900">Matte / Soft-touch</span>
                </li>
                <li className="flex justify-between border-b border-gray-50 pb-2">
                  <span>Weight</span> <span className="font-medium text-gray-900">450g</span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-colors hover:border-indigo-100">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <Heart size={20} />
              </div>
              <h3 className="mb-4 text-lg font-bold text-gray-900">Impact</h3>
              <p className="mb-4 text-sm leading-relaxed text-gray-600">
                Designed to improve mental clarity and aesthetic coherence in your workspace.
              </p>
              <ul className="space-y-2">
                {product.benefits.slice(0, 3).map((benefit, index) => (
                  <li key={`${benefit}-${index}`} className="flex items-center gap-2 text-sm text-gray-700">
                    <ShieldCheck size={14} className="text-green-500" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-sm transition-colors hover:border-indigo-100">
              <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                <Zap size={20} />
              </div>
              <h3 className="mb-4 text-lg font-bold text-gray-900">Production</h3>
              <div className="space-y-4">
                <div>
                  <div className="mb-1 text-xs tracking-wide text-gray-400 uppercase">Origin</div>
                  <div className="font-medium text-gray-900">Kyoto, Japan (Designed)</div>
                </div>
                <div>
                  <div className="mb-1 text-xs tracking-wide text-gray-400 uppercase">Batch</div>
                  <div className="font-medium text-gray-900">Series 04 - Limited</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer
        className="relative z-10 border-t border-gray-100 bg-white py-12 text-center"
        style={revealStyle(380, 'translate3d(0, 20px, 0) scale(0.995)', 420)}
      >
        <p className="text-sm text-gray-400">Pastel Shop (c) 2024. Curated with care.</p>
      </footer>
    </div>
  )
}
