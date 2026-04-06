import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'

type RevealStyle = (delayMs: number, fromTransform: string, durationMs?: number) => React.CSSProperties

export type ProductConceptSectionProps = {
  revealStyle: RevealStyle
  videoUrl: string
  videoPoster: string
  eyebrow?: string
  title?: string
  paragraphs?: string[]
}

export const ProductConceptSection = ({
  revealStyle,
  videoUrl,
  videoPoster,
  eyebrow = 'Le concept',
  title = 'Pense pour un refuge moderne et apaisant 🌿',
  paragraphs = [
    'Chaque courbe et chaque nuance est pensee avec soin. Dans un monde charge, cet objet devient un point d ancrage de calme et de beaute. Nous avons collabore avec des artisans qui savent que l imperfection rend chaque piece vivante.',
    'Que ce soit dans un studio anime ou un salon paisible, il s adapte avec douceur et sublime naturellement l ambiance autour de toi.',
  ],
}: ProductConceptSectionProps) => {
  return (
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
              {eyebrow}
            </span>
            <h2 className="mb-8 text-4xl font-bold md:text-5xl" style={{ color: 'var(--shop-text-primary)' }}>
              {title}
            </h2>
            <div className="space-y-6 text-lg leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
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
                src={videoUrl}
                poster={videoPoster}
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
  )
}
