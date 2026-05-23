import { Layers, X } from 'lucide-react'
import { ParticleButton } from '@features/shop/ui/ParticleButton'
import { StatBar } from '@features/shop/ui/StatBar'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'
import { AuthRequiredAction } from '@features/auth'
import { MediaDeck } from './MediaDeck'
import type { ShopProduct } from '@features/shop/model/types'

type RevealStyle = (delayMs: number, fromTransform: string, durationMs?: number) => React.CSSProperties

export type ProductHeroSectionProps = {
  product: ShopProduct
  entered: boolean
  revealStyle: RevealStyle
  onBuy: () => void
  isLoading: boolean
  onBack: () => void
  setCatMessage: (msg: string) => void
}

export const ProductHeroSection = ({
  product,
  revealStyle,
  onBuy,
  isLoading,
  onBack,
  setCatMessage,
}: ProductHeroSectionProps) => {
  const typeLabel = product.type === 'service' ? 'Service' : 'Produit'
  const seed = product.id.length + product.title.length
  const stat1 = 70 + (seed % 30)
  const stat2 = 60 + ((seed * 2) % 40)
  const stat3 = 85 + ((seed * 3) % 15)
  const closeButtonStyle = revealStyle(120, 'translate3d(0, -10px, 0) scale(0.92)', 360)

  return (
    <>
      {/* Close button */}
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

      {/* Hero content */}
      <section className="relative mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-between gap-12 px-6 py-20 md:flex-row">
        <div
          className="relative z-10 order-2 flex w-full flex-col items-start space-y-8 md:order-1 md:w-1/3"
          style={revealStyle(140, 'translate3d(-28px, 0, 0) scale(0.98)')}
        >
          <div>
            <div
              className="mb-4 inline-flex min-h-11 items-center rounded-full px-4 py-1.5 text-sm font-bold tracking-widest uppercase"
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
            className="mt-12 hidden animate-bounce items-center gap-2 text-sm font-semibold tracking-widest uppercase md:flex"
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
            onAllowed={onBuy}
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
    </>
  )
}
