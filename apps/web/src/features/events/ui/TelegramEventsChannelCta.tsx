export type TelegramEventsChannelCtaVariant = 'standard' | 'compact' | 'minimal'

export type TelegramEventsChannelCtaProps = {
  channelUrl?: string | null
  variant?: TelegramEventsChannelCtaVariant
  className?: string
}

const title = 'Rejoins le canal Telegram'
const body = 'J’y partagerai les rappels, liens utiles, ressources et prochaines dates liées à mes ateliers. C’est aussi le meilleur endroit pour ne rien manquer autour de cet événement.'
const note = 'Optionnel — tu peux participer sans rejoindre le canal.'
const ctaLabel = 'Rejoindre le canal Telegram'

function ArrowIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  )
}

function TelegramIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M21 4.5 3.8 11.3c-1.1.4-1.1 1.9.1 2.2l4.2 1.1 1.6 4.8c.3.9 1.4 1.1 2 .4l2.4-2.8 4.4 3.2c.8.6 1.9.1 2.1-.9L23 6.1c.2-1.1-.9-2-2-1.6Z"
        fill="currentColor"
        opacity="0.95"
      />
      <path
        d="m8.4 14.4 8.8-5.5-6.9 7.1-.2 3"
        stroke="var(--ds-primary-content)"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function MegaphoneIcon({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m3 11 18-5v12L3 14v-3Z" />
      <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
    </svg>
  )
}

function normalizeUrl(value: string | null | undefined): string | null {
  const trimmed = value?.trim()
  return trimmed || null
}

function TelegramLink({ href, compact = false }: { href: string; compact?: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center gap-2 rounded-full font-bold no-underline transition-all hover:-translate-y-0.5 hover:opacity-90 active:translate-y-0 ${compact ? 'px-4 py-2.5 text-sm' : 'px-5 py-3 text-sm'}`}
      style={{
        backgroundColor: 'var(--ds-primary)',
        color: 'var(--ds-primary-content)',
        boxShadow: '0 14px 32px color-mix(in srgb, var(--ds-primary) 24%, transparent)',
      }}
      aria-label="Rejoindre le canal Telegram Jérémie — Events & Ressources"
    >
      <TelegramIcon className="h-4 w-4 shrink-0" />
      <span>{compact ? 'Rejoindre Telegram' : ctaLabel}</span>
      <ArrowIcon className="h-4 w-4" />
    </a>
  )
}

export default function TelegramEventsChannelCta({
  channelUrl,
  variant = 'standard',
  className = '',
}: TelegramEventsChannelCtaProps) {
  const href = normalizeUrl(channelUrl)
  if (!href) return <></>

  if (variant === 'minimal') {
    return (
      <div className={className}>
        <TelegramLink href={href} compact />
      </div>
    )
  }

  if (variant === 'compact') {
    return (
      <aside
        className={`relative overflow-hidden rounded-[28px] border p-5 ${className}`}
        style={{
          backgroundColor: 'color-mix(in srgb, var(--ds-primary) 7%, var(--event-card-bg))',
          borderColor: 'color-mix(in srgb, var(--ds-primary) 18%, var(--card-border))',
          color: 'var(--ds-text)',
        }}
        aria-label="Invitation au canal Telegram Events"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--ds-primary) 13%, transparent)',
                color: 'var(--ds-primary)',
              }}
              aria-hidden="true"
            >
              <MegaphoneIcon className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold leading-tight">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--card-text-muted)' }}>
                Rappels, ressources et prochaines dates au même endroit.
              </p>
            </div>
          </div>
          <TelegramLink href={href} compact />
        </div>
      </aside>
    )
  }

  return (
    <aside
      className={`relative overflow-hidden rounded-[34px] border p-6 shadow-sm md:p-7 ${className}`}
      style={{
        backgroundColor: 'color-mix(in srgb, var(--ds-primary) 6%, var(--event-card-bg))',
        borderColor: 'color-mix(in srgb, var(--ds-primary) 20%, var(--card-border))',
        color: 'var(--ds-text)',
        boxShadow: 'var(--event-card-glow)',
      }}
      aria-label="Invitation au canal Telegram Events"
    >
      <div
        className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full"
        style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 12%, transparent)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-16 -left-10 h-32 w-32 rounded-full"
        style={{ backgroundColor: 'color-mix(in srgb, var(--ds-secondary) 10%, transparent)' }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-4">
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--ds-primary) 14%, transparent)',
              color: 'var(--ds-primary)',
            }}
            aria-hidden="true"
          >
            <MegaphoneIcon className="h-6 w-6" />
          </span>
          <div>
            <p
              className="mb-2 font-mono text-xs font-bold uppercase tracking-[0.18em]"
              style={{ color: 'var(--ds-primary)' }}
            >
              Events & ressources
            </p>
            <h3 className="font-display text-2xl font-black leading-tight">{title}</h3>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed md:text-base" style={{ color: 'var(--card-text-muted)' }}>
              {body}
            </p>
            <p className="mt-3 text-sm font-medium" style={{ color: 'var(--card-text-muted)' }}>
              {note}
            </p>
          </div>
        </div>
        <div className="shrink-0 md:self-end">
          <TelegramLink href={href} />
        </div>
      </div>
    </aside>
  )
}
