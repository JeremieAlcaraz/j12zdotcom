import { Heart, Layers, ShieldCheck, Zap } from 'lucide-react'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'

type RevealStyle = (delayMs: number, fromTransform: string, durationMs?: number) => React.CSSProperties

export type TechCard = {
  icon: 'layers' | 'heart' | 'zap'
  title: string
  tag: string
  content: React.ReactNode
}

export type ProductTechSpecsSectionProps = {
  revealStyle: RevealStyle
  eyebrow?: string
  title?: string
  subtitle?: string
  cards: TechCard[]
}

const ICON_MAP = {
  layers: Layers,
  heart: Heart,
  zap: Zap,
} as const

const ICON_STYLES: Record<keyof typeof ICON_MAP, { bg: string; color: string }> = {
  layers: {
    bg: 'color-mix(in srgb, var(--shop-accent-main) 18%, transparent)',
    color: 'var(--shop-accent-main)',
  },
  heart: {
    bg: 'color-mix(in srgb, var(--ds-primary) 14%, transparent)',
    color: 'var(--ds-primary)',
  },
  zap: {
    bg: 'color-mix(in srgb, #f59e0b 22%, transparent)',
    color: '#d97706',
  },
}

export const ProductTechSpecsSection = ({
  revealStyle,
  eyebrow = 'Fiche technique',
  title = 'Donnees & dimensions',
  subtitle = 'Trois cartes harmonisees pour lire l essentiel d un coup d oeil.',
  cards,
}: ProductTechSpecsSectionProps) => {
  return (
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
            {eyebrow}
          </span>
          <h2 className="mt-4 text-3xl font-bold md:text-4xl" style={{ color: 'var(--shop-text-primary)' }}>
            {title}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm md:text-base" style={{ color: 'var(--shop-text-muted)' }}>
            {subtitle}
          </p>
        </div>

        <div className="shop-tech-grid grid gap-8 md:grid-cols-3">
          {cards.map((card) => {
            const Icon = ICON_MAP[card.icon]
            const styles = ICON_STYLES[card.icon]
            return (
              <InteractiveCardFrameReact
                key={card.title}
                reveal={false}
                interactionPreset="soft"
                className="shop-tech-card rounded-[1.75rem] border border-[var(--shop-border-subtle)] bg-[var(--shop-surface-1)] p-8"
              >
                <div className="shop-tech-card-body">
                  <div
                    className="mb-6 flex h-11 w-11 items-center justify-center rounded-full"
                    style={{ backgroundColor: styles.bg, color: styles.color }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="mb-4 text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>{card.title}</h3>
                  <div className="text-base" style={{ color: 'var(--shop-text-muted)' }}>
                    {card.content}
                  </div>
                  <div className="shop-tech-card-footer mt-4">
                    <span
                      className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium uppercase tracking-wider"
                      style={{
                        color: 'var(--shop-text-subtle)',
                        borderColor: 'var(--shop-border-subtle)',
                        backgroundColor: 'color-mix(in srgb, var(--shop-surface-2) 80%, transparent)',
                      }}
                    >
                      {card.tag}
                    </span>
                  </div>
                </div>
              </InteractiveCardFrameReact>
            )
          })}
        </div>
      </div>
    </section>
  )
}
