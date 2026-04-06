import { useEffect, useRef, useState } from 'react'
import { MoveRight } from 'lucide-react'
import type { ShopProduct } from '@features/shop/model/types'

type MediaSlideContent = {
  type: 'Main' | 'Detail' | 'Context'
  mediaUrl: string
  text: string
}

type CardItemProps = {
  index: number
  displayIndex: number
  displayTotal: number
  isTop: boolean
  content: MediaSlideContent
  onRemove: () => void
  total: number
  title: string
}

const CardItem = ({
  index,
  displayIndex,
  displayTotal,
  isTop,
  content,
  onRemove,
  total,
  title,
}: CardItemProps) => {
  const pointerIdRef = useRef<number | null>(null)
  const didNotifyExitRef = useRef(false)
  const isExitingRef = useRef(false)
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
    if (!isTop || pointerIdRef.current !== event.pointerId || exitingDir !== null || isExitingRef.current) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    pointerIdRef.current = null
    setDragging(false)

    if (Math.abs(dragX) > 100) {
      const direction = dragX > 0 ? 1 : -1
      didNotifyExitRef.current = false
      isExitingRef.current = true
      setExitingDir(direction)
      setDragX(direction * 500)
      return
    }
    isExitingRef.current = false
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
      onTransitionEnd={(event) => {
        if (
          exitingDir !== null &&
          !didNotifyExitRef.current &&
          event.target === event.currentTarget &&
          event.propertyName === 'transform'
        ) {
          didNotifyExitRef.current = true
          onRemove()
        }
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
      <div className="relative flex h-full w-full flex-col justify-between bg-slate-900">
        <img
          src={content.mediaUrl}
          alt={`${title} — visuel ${displayIndex}`}
          className="absolute inset-0 h-full w-full object-cover"
          referrerPolicy="no-referrer"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        <div className="relative z-10 h-full w-full p-8">
          <div className="absolute top-4 left-4 rounded bg-black/35 px-2 py-1 font-mono text-xs text-white/80 backdrop-blur-sm">
            {content.text}
          </div>
          <div className="absolute right-4 bottom-4 font-mono text-xs text-white/80">
            {displayIndex} / {displayTotal}
          </div>
        </div>
      </div>
    </div>
  )
}

export type MediaDeckProps = {
  product: ShopProduct
  setCatMessage: (msg: string) => void
}

export const MediaDeck = ({ product, setCatMessage }: MediaDeckProps) => {
  const [cards, setCards] = useState([0, 1, 2])
  const [showVideoPreview, setShowVideoPreview] = useState(false)
  const resetTimerRef = useRef<number | null>(null)
  const botanicalPlaceholderImages = [
    'https://picsum.photos/seed/botanical-ink-1/1200/1600',
    'https://picsum.photos/seed/botanical-ink-2/1200/1600',
    'https://picsum.photos/seed/botanical-ink-3/1200/1600',
  ]

  const mediaImages = (() => {
    if (product.slug === 'botanical-ink-study') return botanicalPlaceholderImages
    const fromProduct = [product.cover, ...(product.gallery ?? [])].filter(Boolean)
    return fromProduct.length >= 3
      ? fromProduct.slice(0, 3)
      : [...fromProduct, ...botanicalPlaceholderImages].slice(0, 3)
  })()

  const deckVideoUrl =
    product.slug === 'botanical-ink-study'
      ? 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4'
      : 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4'
  const deckVideoPoster =
    product.slug === 'botanical-ink-study'
      ? 'https://picsum.photos/seed/botanical-ink-deck-video/1200/1600'
      : 'https://picsum.photos/seed/shop-deck-video/1200/1600'

  const getSlideContent = (index: number): MediaSlideContent => {
    if (index === 0) return { type: 'Main', mediaUrl: mediaImages[0] ?? botanicalPlaceholderImages[0], text: 'FIG A. Vue principale' }
    if (index === 1) return { type: 'Detail', mediaUrl: mediaImages[1] ?? botanicalPlaceholderImages[1], text: 'FIG B. Detail de texture' }
    return { type: 'Context', mediaUrl: mediaImages[2] ?? botanicalPlaceholderImages[2], text: 'FIG C. Mise en ambiance' }
  }

  const removeCard = () => {
    setCards((prev) => {
      const next = [...prev]
      next.pop()
      if (next.length === 0) {
        if (resetTimerRef.current !== null) {
          window.clearTimeout(resetTimerRef.current)
        }
        setShowVideoPreview(true)
        resetTimerRef.current = window.setTimeout(() => {
          setShowVideoPreview(false)
          setCards([0, 1, 2])
          resetTimerRef.current = null
        }, 5000)
        return []
      }
      return next
    })
    setCatMessage('On feuillette les archives tout en douceur 🌸')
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
            displayIndex={cardIndex + 1}
            displayTotal={3}
            isTop={isTop}
            content={content}
            onRemove={removeCard}
            total={cards.length}
            title={product.title}
          />
        )
      })}

      {cards.length === 0 &&
        (showVideoPreview ? (
          <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] border border-white/20 bg-black shadow-2xl">
            <video
              className="h-full w-full object-cover"
              src={deckVideoUrl}
              poster={deckVideoPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/15 to-transparent" />
            <div className="absolute left-4 top-4 rounded bg-black/35 px-2 py-1 font-mono text-xs text-white/80 backdrop-blur-sm">
              VIDEO • Aperçu en mouvement
            </div>
          </div>
        ) : (
          <div className="absolute inset-0 flex items-center justify-center rounded-[2.5rem] border-2 border-dashed border-gray-200 text-sm tracking-widest text-gray-400 uppercase">
            Rechargement des cartes...
          </div>
        ))}

      <div
        className="absolute -bottom-12 left-0 right-0 flex justify-center gap-2 text-xs tracking-widest uppercase"
        style={{ color: 'var(--shop-text-subtle)' }}
      >
        <MoveRight className="h-4 w-4 animate-pulse" />
        Glisse pour explorer la galerie
      </div>
    </div>
  )
}
