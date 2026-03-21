import { useEffect, useRef, useState } from 'react'
import type { ShopProduct } from '@features/shop/model/types'
import { Heart, Layers, MoveRight, ShieldCheck, X, Zap } from 'lucide-react'
import { ParticleButton } from '@features/shop/ui/ParticleButton'
import { StatBar } from '@features/shop/ui/StatBar'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'
import { AuthGateProvider, AuthRequiredAction } from '@features/auth'

export type ProductDetailPageProps = {
  product: ShopProduct
  onBack: () => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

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

const MediaDeck = ({
  product,
  setCatMessage,
}: {
  product: ShopProduct
  setCatMessage: (msg: string) => void
}) => {
  // Natural stack order: top card starts at 3/3 then 2/3 then 1/3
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

export const ProductDetailPage = ({ product, onBack, setCatMessage }: ProductDetailPageProps) => {
  const [entered, setEntered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const typeLabel = product.type === 'service' ? 'Service' : 'Produit'

  const handleBuy = async () => {
    if (isLoading) return

    // Service avec lien externe (ex: Calendly) → redirection directe
    if (product.type === 'service' && product.ctaUrl) {
      window.location.href = product.ctaUrl
      return
    }

    // Service sans ctaUrl → pas de paiement, message d'info
    if (product.type === 'service' && !product.ctaUrl) {
      setCatMessage('Ce service se réserve sur devis — contacte-moi directement 🌷', 4000)
      return
    }

    setIsLoading(true)
    setCatMessage('Ouverture du paiement sécurisé... 🔒')

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: product.slug }),
      })
      const data = await res.json()
      if (!res.ok || !data.url) throw new Error(data.error ?? 'Erreur inconnue')
      window.location.href = data.url
    } catch (err: any) {
      console.error('[checkout]', err)
      setCatMessage('Oups, une erreur est survenue 😔', 3000)
      setIsLoading(false)
    }
  }

  useEffect(() => {
    setCatMessage("Bienvenue dans l atelier doux 🌷 Glisse les cartes pour explorer.")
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

  const revealStyle = (delayMs: number, fromTransform: string, durationMs = 420) => {
    return {
      opacity: entered ? 1 : 0,
      transform: entered ? 'translate3d(0,0,0) scale(1)' : fromTransform,
      transition: `opacity ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms`,
    }
  }

  const closeButtonStyle = revealStyle(120, 'translate3d(0, -10px, 0) scale(0.92)', 360)
  const detailVideoUrl =
    product.slug === 'botanical-ink-study'
      ? 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4'
      : 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4'
  const detailVideoPoster =
    product.slug === 'botanical-ink-study'
      ? 'https://picsum.photos/seed/botanical-ink-video/1600/900'
      : 'https://picsum.photos/seed/shop-detail-video/1600/900'

  return (
    <AuthGateProvider>
      <div
      className="no-scrollbar fixed inset-0 z-50 overflow-y-auto cursor-none"
      style={{
        ...revealStyle(0, 'translate3d(0, 10px, 0) scale(0.995)', 360),
        backgroundColor: 'var(--shop-page-bg)',
        color: 'var(--shop-text-primary)',
      }}
    >
      <div className="pointer-events-none fixed inset-0">
        <div
          className="absolute top-0 left-1/2 h-full w-[1px] -translate-x-1/2"
          style={{ backgroundColor: 'color-mix(in srgb, var(--shop-border-subtle) 65%, transparent)' }}
        />
      </div>

      <div className="pointer-events-none fixed inset-x-0 top-[6.5rem] z-[60]">
        <div className="mx-auto flex max-w-7xl justify-end px-6">
          <button
            onClick={onBack}
            data-hoverable="true"
            aria-label="Fermer la fiche"
            className="group pointer-events-auto cursor-none rounded-full border p-4 backdrop-blur-md transition-shadow duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:shadow-md"
            style={{
              ...closeButtonStyle,
              borderColor: 'var(--shop-border-subtle)',
              backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
              boxShadow: 'var(--shop-close-glow), var(--shop-shadow-card)',
            }}
          >
            <X
              className="h-6 w-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-90 group-hover:scale-95"
              style={{ color: 'var(--shop-text-muted)' }}
            />
          </button>
        </div>
      </div>

      <section className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-between gap-12 px-6 py-20 md:flex-row">
        <div
          className="relative z-10 order-2 flex w-full flex-col items-start space-y-8 md:order-1 md:w-1/3"
          style={revealStyle(140, 'translate3d(-28px, 0, 0) scale(0.98)')}
        >
          <div>
            <div
              className="mb-4 inline-block rounded-full px-3 py-1 text-xs font-bold tracking-widest uppercase"
              style={{ backgroundColor: 'var(--shop-surface-2)', color: 'var(--shop-text-muted)' }}
            >
              {typeLabel}
            </div>
            <h1 className="mb-2 text-2xl leading-tight font-bold md:text-4xl" style={{ color: 'var(--shop-text-primary)' }}>
              {product.title}
            </h1>
            <p className="text-xl font-light" style={{ color: 'var(--shop-text-muted)' }}>{product.subtitle}</p>
          </div>

          <div className="text-4xl font-medium" style={{ color: 'var(--shop-text-primary)' }}>{product.price}</div>

          <div
            className="mt-12 hidden animate-bounce items-center gap-2 text-xs font-medium tracking-widest uppercase md:flex"
            style={{ color: 'var(--shop-text-subtle)' }}
          >
            <div
              className="h-8 w-1 rounded-full bg-gradient-to-b to-transparent"
              style={{ backgroundImage: 'linear-gradient(to bottom, var(--shop-text-subtle), transparent)' }}
            />
            Fais defiler pour les details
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
          <InteractiveCardFrameReact
            reveal={false}
            interactionPreset="soft"
            dataHoverable
            className="shop-feature-card rounded-3xl border border-[var(--shop-border-subtle)] bg-[color-mix(in_srgb,var(--shop-surface-1)_80%,transparent)] p-8 backdrop-blur-sm"
          >
            <div className="mb-6 flex items-center gap-2">
              <Layers className="h-5 w-5" style={{ color: 'var(--shop-accent-main)' }} />
              <span className="text-sm font-bold tracking-widest uppercase" style={{ color: 'var(--shop-text-primary)' }}>
                Composition
              </span>
            </div>
            <StatBar label="Esthetique" value={stat1} color="bg-rose-400" delay={0.4} />
            <StatBar label="Durabilite" value={stat2} color="bg-indigo-400" delay={0.5} />
            <StatBar label="Singularite" value={stat3} color="bg-amber-400" delay={0.6} />
          </InteractiveCardFrameReact>

          <AuthRequiredAction
            reason="product_buy"
            onUnauthenticated="modal"
            onAllowed={handleBuy}
          >
            {({ onClick, isPending }) => (
              <ParticleButton
                onClick={() => void onClick()}
                disabled={isLoading || isPending}
                className="flex w-full items-center justify-center gap-3 rounded-2xl bg-[var(--ds-primary)] py-6 text-lg font-semibold tracking-wide text-[var(--ds-primary-content)] shadow-[0_18px_32px_-20px_color-mix(in_srgb,var(--ds-primary)_75%,black)] transition-all hover:opacity-95 hover:shadow-[0_22px_40px_-22px_color-mix(in_srgb,var(--ds-primary)_85%,black)] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>
                  {isPending
                    ? 'Connexion...'
                    : isLoading
                      ? 'Chargement...'
                      : product.type === 'service'
                        ? 'Je réserve ma place ✨'
                        : 'Je me lance ✨'}
                </span>
              </ParticleButton>
            )}
          </AuthRequiredAction>
        </div>
      </section>

      <section
        className="relative z-10 rounded-t-[4rem] py-24"
        style={{
          ...revealStyle(280, 'translate3d(0, 26px, 0) scale(0.995)', 460),
          backgroundColor: 'var(--shop-surface-1)',
          boxShadow: '0 -20px 40px rgba(0,0,0,0.02)',
        }}
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-16 md:grid-cols-2">
            <div>
              <span className="mb-2 block text-sm font-bold tracking-widest uppercase" style={{ color: 'var(--shop-accent-main)' }}>
                Le concept
              </span>
              <h2 className="mb-8 text-4xl font-bold md:text-5xl" style={{ color: 'var(--shop-text-primary)' }}>
                Pense pour un refuge moderne et apaisant 🌿
              </h2>
              <div className="space-y-6 text-lg leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
                <p>
                  Chaque courbe et chaque nuance est pensee avec soin. Dans un monde charge,
                  cet objet devient un point d ancrage de calme et de beaute. Nous avons
                  collabore avec des artisans qui savent que l imperfection rend chaque piece
                  vivante.
                </p>
                <p>
                  Que ce soit dans un studio anime ou un salon paisible, il s adapte avec
                  douceur et sublime naturellement l ambiance autour de toi.
                </p>
              </div>
            </div>

            <InteractiveCardFrameReact
              reveal={false}
              interactionPreset="soft"
              dataHoverable
              className="group relative cursor-none"
            >
              <div className="relative aspect-video overflow-hidden rounded-3xl shadow-lg">
                <video
                  className="h-full w-full object-cover"
                  src={detailVideoUrl}
                  poster={detailVideoPoster}
                  autoPlay
                  muted
                  loop
                  playsInline
                  controls
                  preload="metadata"
                />
              </div>
              <div className="absolute -right-6 -bottom-6 -z-10 h-24 w-24 rounded-full" style={{ backgroundColor: 'var(--shop-accent-soft)' }} />
              <div className="absolute -top-6 -left-6 -z-10 h-32 w-32 rounded-full bg-rose-50" />
            </InteractiveCardFrameReact>
          </div>
        </div>
      </section>

      <section
        className="relative z-10 py-24"
        style={{ ...revealStyle(340, 'translate3d(0, 26px, 0) scale(0.995)', 460), backgroundColor: 'var(--shop-page-bg-muted)' }}
      >
        <div className="mx-auto max-w-7xl px-6">
          <div className="mb-16 text-center">
            <span
              className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-semibold tracking-[0.22em] uppercase"
              style={{
                color: 'var(--shop-text-subtle)',
                borderColor: 'var(--shop-border-subtle)',
                backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 82%, transparent)',
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: 'var(--shop-accent-main)' }} />
              Fiche technique
            </span>
            <h2 className="mt-4 text-3xl font-bold md:text-4xl" style={{ color: 'var(--shop-text-primary)' }}>
              Donnees & dimensions
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm md:text-base" style={{ color: 'var(--shop-text-muted)' }}>
              Trois cartes harmonisees pour lire l essentiel d un coup d oeil.
            </p>
          </div>

          <div className="shop-tech-grid grid gap-8 md:grid-cols-3">
            <InteractiveCardFrameReact
              reveal={false}
              interactionPreset="soft"
              className="shop-tech-card rounded-[1.75rem] border border-[var(--shop-border-subtle)] bg-[var(--shop-surface-1)] p-8"
            >
              <div className="shop-tech-card-body">
                <div
                  className="mb-6 flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--shop-accent-main) 18%, transparent)',
                    color: 'var(--shop-accent-main)',
                  }}
                >
                  <Layers size={20} />
                </div>
                <h3 className="mb-5 text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>Materiaux</h3>
                <ul className="space-y-3.5 text-base" style={{ color: 'var(--shop-text-muted)' }}>
                  <li className="flex justify-between border-b pb-2.5" style={{ borderColor: 'var(--shop-border-subtle)' }}>
                    <span>Noyau</span> <span className="font-medium" style={{ color: 'var(--shop-text-primary)' }}>Resine durable</span>
                  </li>
                  <li className="flex justify-between border-b pb-2.5" style={{ borderColor: 'var(--shop-border-subtle)' }}>
                    <span>Finition</span>{' '}
                    <span className="font-medium" style={{ color: 'var(--shop-text-primary)' }}>Mat / toucher doux</span>
                  </li>
                  <li className="flex justify-between border-b pb-2.5" style={{ borderColor: 'var(--shop-border-subtle)' }}>
                    <span>Poids</span> <span className="font-medium" style={{ color: 'var(--shop-text-primary)' }}>450g</span>
                  </li>
                </ul>
                <div className="shop-tech-card-footer">
                  <span
                    className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider"
                    style={{
                      color: 'var(--shop-text-subtle)',
                      borderColor: 'var(--shop-border-subtle)',
                      backgroundColor: 'color-mix(in srgb, var(--shop-surface-2) 80%, transparent)',
                    }}
                  >
                    Choix durable
                  </span>
                </div>
              </div>
            </InteractiveCardFrameReact>

            <InteractiveCardFrameReact
              reveal={false}
              interactionPreset="soft"
              className="shop-tech-card rounded-[1.75rem] border border-[var(--shop-border-subtle)] bg-[var(--shop-surface-1)] p-8"
            >
              <div className="shop-tech-card-body">
                <div
                  className="mb-6 flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--ds-primary) 14%, transparent)',
                    color: 'var(--ds-primary)',
                  }}
                >
                  <Heart size={20} />
                </div>
                <h3 className="mb-4 text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>Impact doux</h3>
                <p className="mb-5 text-base leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
                  Pense pour apporter clarte mentale et harmonie visuelle dans ton espace de travail.
                </p>
                <ul className="space-y-2.5">
                  {product.benefits.slice(0, 3).map((benefit, index) => (
                    <li key={`${benefit}-${index}`} className="flex items-start gap-2.5 text-sm md:text-base" style={{ color: 'var(--shop-text-muted)' }}>
                      <ShieldCheck size={15} className="mt-0.5 shrink-0 text-green-500" />
                      {benefit}
                    </li>
                  ))}
                </ul>
                <div className="shop-tech-card-footer">
                  <span
                    className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider"
                    style={{
                      color: 'var(--shop-text-subtle)',
                      borderColor: 'var(--shop-border-subtle)',
                      backgroundColor: 'color-mix(in srgb, var(--shop-surface-2) 80%, transparent)',
                    }}
                  >
                    Clarte mentale
                  </span>
                </div>
              </div>
            </InteractiveCardFrameReact>

            <InteractiveCardFrameReact
              reveal={false}
              interactionPreset="soft"
              className="shop-tech-card rounded-[1.75rem] border border-[var(--shop-border-subtle)] bg-[var(--shop-surface-1)] p-8"
            >
              <div className="shop-tech-card-body">
                <div
                  className="mb-6 flex h-11 w-11 items-center justify-center rounded-full"
                  style={{
                    backgroundColor: 'color-mix(in srgb, #f59e0b 22%, transparent)',
                    color: '#d97706',
                  }}
                >
                  <Zap size={20} />
                </div>
                <h3 className="mb-4 text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>Production</h3>
                <div className="space-y-5">
                  <div>
                    <div className="mb-1 text-xs tracking-[0.16em] uppercase" style={{ color: 'var(--shop-text-subtle)' }}>Origine</div>
                    <div className="text-2xl leading-tight font-medium" style={{ color: 'var(--shop-text-primary)' }}>Kyoto, Japon</div>
                    <div className="text-sm" style={{ color: 'var(--shop-text-muted)' }}>Conception</div>
                  </div>
                  <div>
                    <div className="mb-1 text-xs tracking-[0.16em] uppercase" style={{ color: 'var(--shop-text-subtle)' }}>Serie</div>
                    <div className="text-lg font-medium" style={{ color: 'var(--shop-text-primary)' }}>Serie 04</div>
                    <div className="text-sm" style={{ color: 'var(--shop-text-muted)' }}>Edition limitee</div>
                  </div>
                </div>
                <div className="shop-tech-card-footer">
                  <span
                    className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider"
                    style={{
                      color: 'var(--shop-text-subtle)',
                      borderColor: 'var(--shop-border-subtle)',
                      backgroundColor: 'color-mix(in srgb, var(--shop-surface-2) 80%, transparent)',
                    }}
                  >
                    Atelier Kyoto
                  </span>
                </div>
              </div>
            </InteractiveCardFrameReact>
          </div>
        </div>
      </section>

      <footer
        className="relative z-10 border-t py-12 text-center"
        style={{
          ...revealStyle(380, 'translate3d(0, 20px, 0) scale(0.995)', 420),
          borderColor: 'var(--shop-border-subtle)',
          backgroundColor: 'var(--shop-surface-1)',
        }}
      >
        <p className="text-sm" style={{ color: 'var(--shop-text-muted)' }}>Pastel Shop (c) 2024. Compose avec douceur 🌸</p>
      </footer>
      </div>
    </AuthGateProvider>
  )
}
