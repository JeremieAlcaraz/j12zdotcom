import { useEffect, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'sonner'
import type { ShopProduct } from '@features/shop/model/types'
import { getProductPageConfig, type ProductPageCta, type ProductPageSection } from '@features/shop/content/productPageConfig'
import { TestimonialsSection } from '@features/shop/ui/sections/TestimonialsSection'
import { CalScriptBooker } from './CalScriptBooker'
import { EditorialClientReview } from './EditorialClientReview'
import { EditorialVerticalStepper } from './EditorialVerticalStepper'
import { AuthGateProvider } from '@features/auth'
import { useRedeemCoins, useWallet } from '@features/gamification'
import FaqAccordionIsland from '@shared/ui/faq/islands/FaqAccordionIsland'
import { X, CheckCircle2, ArrowRight, Star, Sparkles, Coins, CircleHelp, ExternalLink } from 'lucide-react'

type DeclarativeProductDetailPageProps = {
  product: ShopProduct
  onBack: () => void
}

const DEFAULT_CAL_BOOKING_URL = 'https://cal.com/jeremiealcaraz/rdv-decouverte'

const getCalendarBookingHref = (sections: ProductPageSection[]): string | null => {
  const calendarSection = sections.find(
    (section): section is Extract<ProductPageSection, { type: 'calendarCtb' }> => section.enabled !== false && section.type === 'calendarCtb'
  )
  if (!calendarSection) return null

  const calLink = calendarSection.content.calLink?.trim()
  if (calLink) {
    if (/^https?:\/\//i.test(calLink)) return calLink
    return `https://cal.com/${calLink.replace(/^\/+/, '')}`
  }

  const ctaFallback = calendarSection.content.ctaFallback
  if (ctaFallback?.action === 'url' && ctaFallback.href?.trim()) return ctaFallback.href.trim()

  return null
}

const resolveBookingHref = (product: ShopProduct, sections: ProductPageSection[]): string => {
  if (product.ctaUrl?.trim()) return product.ctaUrl.trim()

  const calendarHref = getCalendarBookingHref(sections)
  if (calendarHref) return calendarHref

  const hasBookingSection = sections.some(section => section.enabled !== false && section.type === 'booking')
  if (hasBookingSection) return '#booking'

  return DEFAULT_CAL_BOOKING_URL
}

const resolveCtaHref = (cta: ProductPageCta, product: ShopProduct, sections: ProductPageSection[]): string => {
  if (cta.action === 'anchor') return cta.target ? `#${cta.target}` : '#'
  if (cta.action === 'url') return cta.href ?? '#'
  if (cta.action === 'checkout' || cta.action === 'redeemCoins') return '#'
  return resolveBookingHref(product, sections)
}

const CtaButton = ({
  cta,
  product,
  sections,
  variant = 'primary',
  size = 'md',
}: {
  cta: ProductPageCta
  product: ShopProduct
  sections: ProductPageSection[]
  variant?: 'primary' | 'secondary' | 'inline'
  size?: 'md' | 'lg'
}) => {
  const href = resolveCtaHref(cta, product, sections)
  const isLg = size === 'lg'
  const [isLoading, setIsLoading] = useState(false)
  const [isRedeemConfirmOpen, setIsRedeemConfirmOpen] = useState(false)
  const [isBrowser, setIsBrowser] = useState(false)
  const { wallet, status: walletStatus } = useWallet({ autoLoad: cta.action === 'redeemCoins' })
  const redeemCoins = useRedeemCoins({
    onSuccess: nextWallet => {
      setIsRedeemConfirmOpen(false)
      toast.success(`✨ 1 ticket gagné ! Tu as échangé ${nextWallet.coinsPerTicket} Love Coins.`)
    },
    onError: message => {
      toast.error(message || 'Impossible d\'échanger tes Love Coins pour le moment.')
    },
  })

  useEffect(() => {
    setIsBrowser(typeof window !== 'undefined')
  }, [])

  const runCheckout = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const res = await fetch('/bff/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug: product.slug }),
      })

      const raw = await res.text()
      let data: any = null
      try {
        data = raw ? JSON.parse(raw) : null
      } catch {
        data = null
      }

      if (!res.ok || !data?.url) {
        throw new Error(data?.error ?? 'Le checkout est indisponible pour le moment. Réessaie dans un instant.')
      }

      window.location.href = data.url
    } catch (error: any) {
      console.error('[declarative-checkout]', error)
      setIsLoading(false)
      window.alert(error?.message ?? 'Oups, impossible d\'ouvrir le checkout pour le moment.')
    }
  }

  const canRedeem = Boolean(wallet?.canRedeemTicket)
  const coinsPerTicket = wallet?.coinsPerTicket

  const runRedeemCoins = async () => {
    if (redeemCoins.isRedeeming || !canRedeem) return
    await redeemCoins.redeem()
  }

  if (cta.action === 'checkout') {
    const checkoutBaseClass =
      variant === 'secondary'
        ? `rounded-2xl border-2 ${isLg ? 'px-7 py-4 text-base' : 'px-5 py-3 text-sm'} font-semibold tracking-wide transition-all duration-300`
        : variant === 'inline'
          ? 'inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold tracking-wide text-white transition-all duration-300'
          : `inline-flex items-center gap-2 rounded-2xl ${isLg ? 'px-8 py-4 text-base' : 'px-6 py-3.5 text-sm'} font-semibold tracking-wide transition-all duration-300`

    const checkoutStyle =
      variant === 'secondary'
        ? {
            borderColor: 'var(--shop-text-muted)',
            color: 'var(--shop-text-primary)',
            backgroundColor: 'transparent',
          }
        : variant === 'inline'
          ? {
              backgroundColor: 'var(--shop-accent-main)',
              boxShadow: 'var(--shop-shadow-card)',
            }
          : {
              backgroundColor: 'var(--ds-primary)',
              color: 'var(--ds-primary-content)',
              boxShadow: '0 18px 32px -20px color-mix(in srgb, var(--ds-primary) 75%, black)',
            }

    return (
      <button
        type="button"
        onClick={() => void runCheckout()}
        disabled={isLoading}
        className={checkoutBaseClass}
        style={checkoutStyle}
      >
        {isLoading ? 'Ouverture…' : cta.label}
        <ArrowRight className="h-4 w-4" />
      </button>
    )
  }

  if (cta.action === 'redeemCoins') {
    const disabled = walletStatus !== 'ready' || !canRedeem || redeemCoins.isRedeeming
    const helperTitle =
      walletStatus === 'unauth'
        ? 'Connecte-toi pour voir ton solde Love Coins.'
        : wallet
          ? wallet.canRedeemTicket
            ? `Échanger ${wallet.coinsPerTicket} Love Coins contre 1 Ticket Violet.`
            : `Il manque ${wallet.nextTicketCoinsRemaining} Love Coins pour obtenir 1 Ticket Violet.`
          : cta.helper ?? 'Charge ton wallet pour voir si tu peux obtenir 1 Ticket Violet.'

    return (
      <>
        <button
          type="button"
          onClick={() => {
            if (disabled) return
            setIsRedeemConfirmOpen(true)
          }}
          disabled={disabled}
          className={`inline-flex items-center gap-2 rounded-2xl border-2 ${isLg ? 'px-7 py-4 text-base' : 'px-5 py-3 text-sm'} font-semibold tracking-wide transition-all duration-300 ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
          style={{
            borderColor: disabled
              ? 'var(--shop-text-muted)'
              : 'color-mix(in srgb, var(--ds-secondary) 35%, var(--shop-text-muted))',
            color: disabled ? 'var(--shop-text-primary)' : 'var(--ds-secondary-content)',
            backgroundColor: disabled
              ? 'color-mix(in srgb, var(--shop-surface-2) 80%, transparent)'
              : 'var(--ds-secondary)',
          }}
          title={helperTitle}
        >
          <Coins className="h-4 w-4" />
          {redeemCoins.isRedeeming ? 'Échange…' : coinsPerTicket ? `Acheter avec ${coinsPerTicket} Love Coins` : cta.label}
          <span className="inline-flex items-center" title={helperTitle}>
            <CircleHelp className="h-4 w-4" />
          </span>
        </button>

        {isBrowser &&
          isRedeemConfirmOpen &&
          createPortal(
            <div className="fixed inset-0 z-[1000]">
              <button
                type="button"
                className="absolute inset-0"
                style={{ backgroundColor: 'transparent' }}
                aria-label="Fermer"
                onClick={() => setIsRedeemConfirmOpen(false)}
              />
              <div
                className="fixed left-1/2 top-1/2 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl border p-5 shadow-2xl"
                style={{
                  backgroundColor: 'var(--shop-surface-1, var(--color-base-100, #fff))',
                  borderColor: 'var(--shop-border-subtle, color-mix(in srgb, var(--color-base-content, #111827) 16%, transparent))',
                }}
              >
                <h3 className="text-base font-bold" style={{ color: 'var(--shop-text-primary, var(--color-base-content, #111827))' }}>
                  Confirmer l'échange ?
                </h3>
                <p className="mt-2 text-sm" style={{ color: 'var(--shop-text-muted, color-mix(in srgb, var(--color-base-content, #111827) 72%, transparent))' }}>
                  Tu vas échanger <strong>{coinsPerTicket} Love Coins</strong> contre <strong>1 Ticket Violet</strong>.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button
                    type="button"
                    className="rounded-xl border px-4 py-2 text-sm font-semibold"
                    style={{
                      borderColor: 'var(--shop-border-subtle, color-mix(in srgb, var(--color-base-content, #111827) 16%, transparent))',
                      color: 'var(--shop-text-muted, color-mix(in srgb, var(--color-base-content, #111827) 72%, transparent))',
                      backgroundColor: 'transparent',
                    }}
                    onClick={() => setIsRedeemConfirmOpen(false)}
                    disabled={redeemCoins.isRedeeming}
                  >
                    Non
                  </button>
                  <button
                    type="button"
                    className="rounded-xl px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--ds-primary)',
                      color: 'var(--ds-primary-content)',
                    }}
                    onClick={() => void runRedeemCoins()}
                    disabled={redeemCoins.isRedeeming}
                  >
                    {redeemCoins.isRedeeming ? 'Échange...' : 'Oui'}
                  </button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </>
    )
  }

  if (variant === 'secondary') {
    return (
      <a
        href={href}
        className={`rounded-2xl border-2 ${isLg ? 'px-7 py-4 text-base' : 'px-5 py-3 text-sm'} font-semibold tracking-wide transition-all duration-300`}
        style={{
          borderColor: 'var(--shop-text-muted)',
          color: 'var(--shop-text-primary)',
          backgroundColor: 'transparent',
        }}
      >
        {cta.label}
      </a>
    )
  }
  if (variant === 'inline') {
    return (
      <a
        href={href}
        className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-semibold tracking-wide text-white transition-all duration-300"
        style={{
          backgroundColor: 'var(--shop-accent-main)',
          boxShadow: 'var(--shop-shadow-card)',
        }}
      >
        {cta.label}
        <ArrowRight className="h-4 w-4" />
      </a>
    )
  }
  return (
    <a
      href={href}
      className={`inline-flex items-center gap-2 rounded-2xl ${isLg ? 'px-8 py-4 text-base' : 'px-6 py-3.5 text-sm'} font-semibold tracking-wide transition-all duration-300`}
      style={{
        backgroundColor: 'var(--ds-primary)',
        color: 'var(--ds-primary-content)',
        boxShadow: '0 18px 32px -20px color-mix(in srgb, var(--ds-primary) 75%, black)',
      }}
    >
      {cta.label}
      <ArrowRight className="h-4 w-4" />
    </a>
  )
}

const RevealWrapper = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 60 + delay)
    return () => clearTimeout(t)
  }, [delay])
  return (
    <div
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0,0,0) scale(1)' : 'translate3d(0, 16px, 0) scale(0.98)',
        transition: `opacity 460ms cubic-bezier(0.22,1,0.36,1) ${delay}ms, transform 460ms cubic-bezier(0.22,1,0.36,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  )
}

const SectionHeading = ({ title, centered = false }: { title: string; centered?: boolean }) => (
  <h2
    className={`text-2xl font-bold md:text-3xl ${centered ? 'text-center' : ''}`}
    style={{ color: 'var(--shop-text-primary)' }}
  >
    {title}
  </h2>
)

// Bleeds background to full container width by cancelling parent padding
const BleedBand = ({ children, className = '', style = {} }: { children: ReactNode; className?: string; style?: CSSProperties }) => (
  <div className={`-mx-6 px-6 md:-mx-12 md:px-12 ${className}`} style={style}>
    {children}
  </div>
)

const EditorialCloseButton = ({ onBack }: { onBack: () => void }) => (
  <div className="pointer-events-none fixed inset-x-0 top-[5.25rem] z-[60] md:top-[6.5rem]">
    <div className="mx-auto flex max-w-[1200px] justify-end px-5 md:px-8">
      <button
        type="button"
        onClick={onBack}
        aria-label="Fermer la fiche"
        className="formation-editorial-close-button group pointer-events-auto rounded-full border p-3 backdrop-blur-md transition-shadow duration-500 hover:shadow-md"
        style={{
          borderColor: 'var(--fe-border)',
          backgroundColor: 'color-mix(in srgb, var(--fe-bg) 82%, transparent)',
          boxShadow: '0 8px 24px -16px color-mix(in srgb, var(--fe-text) 42%, transparent)',
        }}
      >
        <X className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" style={{ color: 'var(--fe-text-muted)' }} />
      </button>
    </div>
  </div>
)

const EditorialCta = ({
  cta,
  product,
  sections,
  variant = 'primary',
}: {
  cta: ProductPageCta
  product: ShopProduct
  sections: ProductPageSection[]
  variant?: 'primary' | 'secondary' | 'text'
}) => {
  const href = resolveCtaHref(cta, product, sections)
  return (
    <a className={`formation-editorial-cta formation-editorial-cta--${variant}`} href={href}>
      {cta.label}
      {variant !== 'text' && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
    </a>
  )
}

const editorialStyles = `
.formation-editorial-page {
  /* Formation editorial aliases, deliberately local and derived from the global DS. */
  --fe-bg: color-mix(in srgb, var(--ds-bg) 94%, var(--ds-secondary) 6%);
  --fe-bg-muted: color-mix(in srgb, var(--ds-bg-muted) 72%, var(--ds-secondary) 8%);
  --fe-text: var(--ds-text);
  --fe-text-muted: color-mix(in srgb, var(--ds-text) 72%, transparent);
  --fe-surface: color-mix(in srgb, var(--ds-card-bg) 88%, var(--fe-bg));
  --fe-border: color-mix(in srgb, var(--ds-border) 72%, transparent);
  --fe-selection-bg: color-mix(in srgb, var(--ds-secondary) 24%, var(--ds-bg));
  --fe-accent-pill-bg: color-mix(in srgb, var(--ds-accent, var(--ds-primary)) 15%, var(--ds-bg));

  /* Local rhythm primitives. Extract globally only after another formation reuses them. */
  --fe-radius-md: var(--ds-radius-lg);
  --fe-radius-card: calc(var(--ds-radius-lg) + .75rem);
  --fe-radius-pill: 999px;
  --fe-motion-fast: 180ms;
  --fe-ease: ease;
  --fe-shadow-soft: 0 18px 48px -34px color-mix(in srgb, var(--ds-text) 44%, transparent);

  min-height: 100vh;
  overflow-x: hidden;
  background: var(--fe-bg);
  color: var(--fe-text);
  font-family: var(--font-family-sans, 'Nunito', ui-sans-serif, system-ui, sans-serif);
  -webkit-font-smoothing: antialiased;
}

.formation-editorial-page,
.formation-editorial-page * { cursor: auto; box-sizing: border-box; }
.formation-editorial-page::selection { background: var(--fe-selection-bg); color: var(--fe-text); }

.formation-editorial-container {
  width: min(100%, 64rem);
  margin: 0 auto;
  padding: 0 1.5rem;
}

.formation-editorial-container--narrow { width: min(100%, 48rem); }
.formation-editorial-container--final { width: min(100%, 42rem); }

.formation-editorial-page h1,
.formation-editorial-page h2,
.formation-editorial-page h3,
.formation-editorial-testimonial blockquote,
.formation-editorial-faq summary {
  font-family: var(--font-family-heading, 'Playfair Display', ui-serif, Georgia, serif);
  font-weight: 400;
  letter-spacing: -0.035em;
}

.formation-editorial-hero {
  position: relative;
  overflow: hidden;
  padding: 3.25rem 0 6.5rem;
}

.formation-editorial-hero::before,
.formation-editorial-final::before {
  content: '';
  position: absolute;
  z-index: 0;
  pointer-events: none;
  border-radius: var(--fe-radius-pill);
  filter: blur(110px);
}

.formation-editorial-hero::before {
  top: -8rem;
  left: 50%;
  width: 50rem;
  height: 50rem;
  transform: translateX(-50%);
  background: color-mix(in srgb, var(--ds-primary) 16%, transparent);
}

.formation-editorial-hero-shell {
  position: relative;
  z-index: 1;
  max-width: 46rem;
  margin: 3.5rem auto 0;
}

.formation-editorial-hero-content {
  text-align: center;
}

.formation-editorial-guide-card {
  display: grid;
  width: min(100%, 38rem);
  grid-template-columns: auto minmax(0, 1fr);
  gap: 1rem;
  align-items: center;
  margin: 4.25rem auto 0;
  border: 1px solid color-mix(in srgb, var(--fe-border) 72%, transparent);
  border-radius: var(--fe-radius-card);
  background: color-mix(in srgb, var(--fe-surface) 86%, transparent);
  padding: .85rem;
  text-align: left;
  box-shadow: 0 18px 48px -40px color-mix(in srgb, var(--fe-text) 42%, transparent);
}

.formation-editorial-guide-card img {
  display: block;
  width: clamp(4.5rem, 16vw, 6.5rem);
  aspect-ratio: 4 / 5;
  object-fit: cover;
  border-radius: calc(var(--fe-radius-md) - .25rem);
  background: var(--fe-surface);
}

.formation-editorial-guide-card figcaption {
  display: grid;
  gap: .25rem;
}

.formation-editorial-guide-card strong {
  color: var(--fe-text);
  font-size: .95rem;
  font-weight: 600;
}

.formation-editorial-guide-card span {
  color: var(--fe-text-muted);
  font-size: .9rem;
  line-height: 1.55;
}

.formation-editorial-pill {
  display: inline-block;
  margin-bottom: 2rem;
  border-radius: var(--fe-radius-pill);
  background: var(--fe-accent-pill-bg);
  padding: .45rem 1rem;
  color: var(--fe-text-muted);
  font-size: .75rem;
  font-weight: 500;
  letter-spacing: .08em;
  text-transform: uppercase;
}

.formation-editorial-hero h1 {
  margin: 0 0 2rem;
  color: var(--fe-text);
  font-size: clamp(3.1rem, 7vw, 5.6rem);
  line-height: 1.08;
}

:is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-hero h1 {
  max-width: 40rem;
  margin-right: auto;
  margin-left: auto;
  font-size: clamp(2.45rem, 5.5vw, 4.2rem);
  line-height: 1.12;
}

.formation-editorial-hero p {
  max-width: 40rem;
  margin: 0 auto;
  color: var(--fe-text-muted);
  font-size: clamp(1.08rem, 2vw, 1.25rem);
  font-weight: 300;
  line-height: 1.75;
}

.formation-editorial-microcopy {
  display: block;
  margin-top: 1.6rem;
  color: color-mix(in srgb, var(--fe-text-muted) 62%, transparent);
  font-size: .9rem;
}

.formation-editorial-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-top: 3rem;
}

.formation-editorial-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .55rem;
  border-radius: var(--fe-radius-pill);
  padding: 1rem 2rem;
  font-size: .92rem;
  font-weight: 500;
  text-decoration: none;
  transition: transform var(--fe-motion-fast) var(--fe-ease), background var(--fe-motion-fast) var(--fe-ease), border-color var(--fe-motion-fast) var(--fe-ease);
}

.formation-editorial-close-button:focus-visible,
.formation-editorial-cta:focus-visible,
.formation-editorial-faq summary:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--ds-primary) 70%, transparent);
  outline-offset: 4px;
}

.formation-editorial-cta:hover { transform: translateY(-1px); }
.formation-editorial-cta--primary { background: var(--ds-primary); color: var(--ds-primary-content); box-shadow: 0 14px 30px -22px color-mix(in srgb, var(--ds-primary) 70%, transparent); }
.formation-editorial-cta--primary:hover { background: color-mix(in srgb, var(--ds-primary) 88%, var(--ds-text)); }
.formation-editorial-cta--secondary { border: 1px solid color-mix(in srgb, var(--ds-primary) 28%, var(--ds-border)); color: var(--ds-primary); background: color-mix(in srgb, var(--ds-primary) 7%, transparent); }
.formation-editorial-cta--secondary:hover { border-color: color-mix(in srgb, var(--ds-primary) 52%, var(--ds-border)); background: color-mix(in srgb, var(--ds-primary) 11%, transparent); }
.formation-editorial-cta--text { padding: 0; color: var(--ds-primary); text-decoration: underline; text-underline-offset: .25rem; }

.formation-editorial-page--formation-notion-v2 .formation-editorial-hero::before {
  top: -10rem;
  width: 42rem;
  height: 42rem;
  background: color-mix(in srgb, var(--ds-primary) 7%, transparent);
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-pill {
  color: color-mix(in srgb, var(--fe-text) 82%, transparent);
  font-size: .875rem;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-hero h1 {
  font-size: clamp(2.35rem, 5.25vw, 4.2rem);
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-guide-card strong,
.formation-editorial-page--formation-notion-v2 .formation-editorial-guide-card span,
.formation-editorial-page--formation-notion-v2 .formation-editorial-microcopy,
.formation-editorial-page--formation-notion-v2 .formation-editorial-list li,
.formation-editorial-page--formation-notion-v2 .formation-editorial-module-card p,
.formation-editorial-page--formation-notion-v2 .formation-editorial-calendar p,
.formation-editorial-page--formation-notion-v2 .formation-editorial-calendar li,
.formation-editorial-page--formation-notion-v2 .formation-editorial-final p {
  font-size: 1.125rem;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-kicker {
  font-size: .95rem;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-guide-card span,
.formation-editorial-page--formation-notion-v2 .formation-editorial-microcopy,
.formation-editorial-page--formation-notion-v2 .formation-editorial-list li,
.formation-editorial-page--formation-notion-v2 .formation-editorial-module-card p,
.formation-editorial-page--formation-notion-v2 .formation-editorial-calendar p,
.formation-editorial-page--formation-notion-v2 .formation-editorial-calendar ul,
.formation-editorial-page--formation-notion-v2 .formation-editorial-final p {
  color: color-mix(in srgb, var(--fe-text) 82%, transparent);
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-cta {
  min-height: 2.75rem;
  font-size: 1.125rem;
}

:is(.formation-editorial-page--formation-notion-v2, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-cta--secondary {
  border-color: color-mix(in srgb, var(--ds-primary) 44%, var(--fe-border));
  background: color-mix(in srgb, var(--fe-surface) 86%, var(--ds-primary) 14%);
  color: color-mix(in srgb, var(--fe-text) 90%, var(--ds-primary));
  font-weight: 650;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--fe-text) 10%, transparent);
}

:is(.formation-editorial-page--formation-notion-v2, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-cta--secondary:hover {
  border-color: color-mix(in srgb, var(--ds-primary) 60%, var(--fe-border));
  background: color-mix(in srgb, var(--fe-surface) 78%, var(--ds-primary) 22%);
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-cta--text {
  min-height: 2.75rem;
  align-items: center;
  padding: .5rem 0;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement {
  --fe-ornament-top: 5.25rem;
  position: relative;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement h2 {
  max-width: 42rem;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-layout {
  display: grid;
  gap: 1.9rem;
  align-items: start;
  max-width: 41rem;
  margin: 2.25rem auto 0;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual {
  position: absolute;
  top: var(--fe-ornament-top);
  right: clamp(1rem, 6vw, 4.5rem);
  z-index: 1;
  width: clamp(5.25rem, 18vw, 7rem);
  margin: 0;
  overflow: visible;
  border-radius: 42% 58% 46% 54% / 52% 45% 55% 48%;
  background: color-mix(in srgb, var(--fe-surface) 76%, transparent);
  box-shadow: 0 20px 44px -36px color-mix(in srgb, var(--fe-text) 44%, transparent);
  isolation: isolate;
  transform-origin: 50% calc(-1 * var(--fe-ornament-top));
  animation: formation-editorial-ornament-sway 9s ease-in-out infinite;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual::before {
  content: '';
  position: absolute;
  bottom: calc(100% - .2rem);
  left: 50%;
  width: 1px;
  height: calc(var(--fe-ornament-top) + .2rem);
  transform: translateX(-50%);
  background: linear-gradient(to bottom, color-mix(in srgb, var(--fe-text) 12%, transparent), color-mix(in srgb, var(--fe-text) 20%, transparent));
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  border-radius: inherit;
  pointer-events: none;
  background: radial-gradient(circle at 50% 50%, transparent 50%, var(--fe-bg) 96%);
  opacity: .64;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  overflow: hidden;
  border-radius: inherit;
  aspect-ratio: 1;
  object-fit: cover;
  object-position: 50% 60%;
  opacity: .82;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual-ring {
  position: absolute;
  bottom: calc(100% - .35rem);
  left: 50%;
  z-index: 3;
  width: .72rem;
  height: .72rem;
  transform: translateX(-50%);
  border: 1px solid color-mix(in srgb, var(--fe-text) 20%, transparent);
  border-radius: var(--fe-radius-pill);
  background: color-mix(in srgb, var(--fe-bg) 92%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--fe-bg) 72%, transparent);
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-statement ul {
  gap: 1.25rem;
  max-width: 41rem;
  margin-top: .15rem;
  color: color-mix(in srgb, var(--fe-text) 80%, transparent);
  font-size: clamp(1.125rem, 2.6vw, 1.22rem);
  line-height: 1.72;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-principle {
  position: relative;
  border-left: 2px solid color-mix(in srgb, var(--ds-primary) 36%, transparent);
  padding-left: 1.25rem;
  text-align: left;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-principle strong {
  font-size: 1.05em;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-calbox .text-sm {
  font-size: 1.125rem;
  line-height: 1.6;
}

.formation-editorial-band { padding: 6rem 0; }
.formation-editorial-band--sand { background: color-mix(in srgb, var(--fe-bg-muted) 38%, transparent); }
.formation-editorial-band--white { background: var(--fe-surface); border-top: 1px solid var(--fe-border); border-bottom: 1px solid var(--fe-border); }
.formation-editorial-band--soft { background: color-mix(in srgb, var(--fe-bg-muted) 24%, transparent); }

.formation-editorial-before-after {
  display: grid;
  gap: 3rem;
}

.formation-editorial-kicker {
  margin: 0 0 1.5rem;
  color: var(--fe-text);
  font-family: var(--font-family-sans, 'Nunito', ui-sans-serif, system-ui, sans-serif) !important;
  font-size: .82rem;
  font-weight: 500;
  letter-spacing: .15em;
  text-transform: uppercase;
}

.formation-editorial-kicker--muted { color: var(--fe-text-muted); }
.formation-editorial-before-after .formation-editorial-kicker {
  margin-bottom: 1.65rem;
  font-size: clamp(1rem, 1.7vw, 1.18rem);
  font-weight: 850;
  letter-spacing: .08em;
  line-height: 1.35;
}
.formation-editorial-list { display: grid; gap: 1.5rem; margin: 0; padding: 0; list-style: none; }
.formation-editorial-list li { display: flex; gap: 1rem; color: var(--fe-text-muted); line-height: 1.72; }
.formation-editorial-list p { margin: 0; }
.formation-editorial-dot { width: .4rem; height: .4rem; flex: 0 0 auto; margin-top: .65rem; border-radius: var(--fe-radius-pill); background: color-mix(in srgb, var(--fe-text) 20%, transparent); }
.formation-editorial-check { width: 1.25rem; height: 1.25rem; flex: 0 0 auto; margin-top: .1rem; color: var(--ds-secondary); }

.formation-editorial-band--checklist {
  background:
    radial-gradient(circle at 50% 0%, color-mix(in srgb, var(--ds-secondary) 7%, transparent), transparent 36rem),
    color-mix(in srgb, var(--fe-bg-muted) 30%, transparent);
}

.formation-editorial-band--checklist h2 {
  max-width: 52rem;
  margin: 0 auto;
  color: var(--fe-text);
  font-size: clamp(2.1rem, 4.6vw, 3.5rem);
  line-height: 1.16;
  text-align: center;
}

.formation-editorial-checklist {
  display: grid;
  gap: 0;
  max-width: 62rem;
  margin: 3rem auto 0;
  padding: clamp(1.15rem, 2.8vw, 1.9rem);
  list-style: none;
  border: 1px solid color-mix(in srgb, var(--fe-border) 78%, transparent);
  border-radius: calc(var(--fe-radius-card) + .25rem);
  background: color-mix(in srgb, var(--fe-surface) 84%, transparent);
  box-shadow: 0 24px 70px -58px color-mix(in srgb, var(--fe-text) 34%, transparent);
}

.formation-editorial-checklist li {
  display: flex;
  gap: .9rem;
  align-items: flex-start;
  border-bottom: 1px solid color-mix(in srgb, var(--fe-border) 68%, transparent);
  padding: 1rem 0;
  color: color-mix(in srgb, var(--fe-text) 86%, transparent);
  font-size: clamp(1rem, 1.6vw, 1.1rem);
  line-height: 1.58;
}

.formation-editorial-checklist svg {
  width: 1.12rem;
  height: 1.12rem;
  flex: 0 0 auto;
  margin-top: .18rem;
  color: var(--ds-secondary);
}

.formation-editorial-band--pricing { padding: 5.5rem 0; }

.formation-editorial-pricing__title {
  max-width: 44rem;
  margin: 0 auto 2.6rem;
  text-align: center;
  font-size: clamp(2rem, 4vw, 3.05rem);
  line-height: 1.16;
}

.formation-editorial-pricing {
  display: grid;
  gap: clamp(1.35rem, 3.5vw, 2.5rem);
  align-items: center;
  max-width: 58rem;
  margin: 0 auto;
}

.formation-editorial-pricing__price {
  border: 1px solid color-mix(in srgb, var(--ds-primary) 18%, var(--fe-border));
  border-radius: calc(var(--fe-radius-card) + .1rem);
  background:
    radial-gradient(circle at 18% 0%, color-mix(in srgb, var(--ds-primary) 10%, transparent), transparent 15rem),
    color-mix(in srgb, var(--fe-surface) 90%, transparent);
  padding: clamp(1.45rem, 2.5vw, 1.95rem);
  box-shadow: 0 20px 54px -44px color-mix(in srgb, var(--fe-text) 34%, transparent);
}

.formation-editorial-pricing__eyebrow {
  display: block;
  margin-bottom: .75rem;
  color: var(--ds-primary);
  font-size: .78rem;
  font-weight: 850;
  letter-spacing: .12em;
  text-transform: uppercase;
}

.formation-editorial-pricing__amount {
  margin: 0;
  color: var(--fe-text);
  font-size: clamp(2.2rem, 4vw, 3.2rem);
  font-weight: 650;
  letter-spacing: -.035em;
  line-height: 1.04;
}

.formation-editorial-pricing__subtext {
  margin: 1rem 0 0;
  color: var(--fe-text-muted);
  font-size: clamp(1.05rem, 2vw, 1.22rem);
  line-height: 1.55;
}

.formation-editorial-pricing__note {
  margin: 1.4rem 0 0;
  color: color-mix(in srgb, var(--fe-text) 70%, transparent);
  font-size: .95rem;
  line-height: 1.6;
}

.formation-editorial-pricing__action { margin-top: 1.6rem; }

.formation-editorial-pricing__details {
  display: grid;
  gap: .9rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.formation-editorial-pricing__details li {
  display: flex;
  gap: .8rem;
  align-items: flex-start;
  color: color-mix(in srgb, var(--fe-text) 84%, transparent);
  font-size: clamp(1rem, 1.7vw, 1.08rem);
  line-height: 1.62;
}

.formation-editorial-pricing__details svg {
  width: 1.08rem;
  height: 1.08rem;
  flex: 0 0 auto;
  margin-top: .25rem;
  color: var(--ds-secondary);
}

.formation-editorial-statement { padding: 8rem 0; text-align: center; }
.formation-editorial-statement h2 { margin: 0 auto; max-width: 48rem; font-size: clamp(2.05rem, 5vw, 3.5rem); line-height: 1.16; }
.formation-editorial-statement ul { display: grid; gap: .8rem; max-width: 44rem; margin: 2rem auto 0; padding: 0; list-style: none; color: var(--fe-text-muted); font-size: 1.05rem; font-weight: 300; line-height: 1.75; }
.formation-editorial-principle { display: grid; gap: .35rem; }
.formation-editorial-principle strong { color: var(--fe-text); font-family: var(--font-family-sans, 'Nunito', ui-sans-serif, system-ui, sans-serif); font-size: 1.05em; font-weight: 700; letter-spacing: -.01em; }
.formation-editorial-principle span { color: inherit; }

@keyframes formation-editorial-ornament-sway {
  0%, 100% { transform: rotate(-1.2deg); }
  50% { transform: rotate(1.2deg); }
}

@media (prefers-reduced-motion: reduce) {
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual { animation: none; }
}

.formation-editorial-section-heading { margin-bottom: 4rem; text-align: center; }
.formation-editorial-section-heading h2,
.formation-editorial-faq h2,
.formation-editorial-final h2 { margin: 0; font-size: clamp(2rem, 4vw, 3.4rem); line-height: 1.18; }

.formation-editorial-module-grid { display: grid; gap: 2rem; }
.formation-editorial-module-card { border: 1px solid var(--fe-border); border-radius: var(--fe-radius-card); background: var(--fe-surface); padding: 2rem; box-shadow: var(--fe-shadow-soft); transition: transform var(--fe-motion-fast) var(--fe-ease), border-color var(--fe-motion-fast) var(--fe-ease); }
.formation-editorial-module-card:hover { transform: translateY(-5px); border-color: color-mix(in srgb, var(--ds-primary) 24%, var(--fe-border)); }
.formation-editorial-module-card h3 { margin: 0 0 .75rem; font-size: 1.25rem; }
.formation-editorial-module-card p { margin: 0; color: var(--fe-text-muted); font-size: .92rem; line-height: 1.75; }
.formation-editorial-module-number { display: inline-flex; width: 2.6rem; height: 2.6rem; align-items: center; justify-content: center; margin-bottom: 1.4rem; border-radius: var(--fe-radius-pill); background: color-mix(in srgb, var(--ds-primary) 14%, var(--ds-bg)); color: var(--ds-primary); font-size: .9rem; font-weight: 500; }

.formation-editorial-section-heading--duo p {
  max-width: 44rem;
  margin: 1rem auto 0;
  color: var(--fe-text-muted);
  font-size: clamp(1.05rem, 2vw, 1.18rem);
  line-height: 1.75;
}

.formation-editorial-duo-grid {
  display: grid;
  gap: 1.4rem;
}

.formation-editorial-duo-card {
  position: relative;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--fe-border) 78%, transparent);
  border-radius: var(--fe-radius-card);
  background: linear-gradient(180deg, color-mix(in srgb, var(--fe-surface) 96%, transparent), color-mix(in srgb, var(--fe-sand) 26%, var(--fe-surface)));
  padding: clamp(1.6rem, 3vw, 2.2rem);
  box-shadow: var(--fe-shadow-soft);
}

.formation-editorial-duo-card::before {
  content: '';
  position: absolute;
  top: -5rem;
  right: -4rem;
  width: 11rem;
  height: 11rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ds-primary) 8%, transparent);
}

.formation-editorial-duo-card__portrait {
  position: relative;
  display: block;
  width: clamp(5.25rem, 12vw, 6.75rem);
  margin: 0 0 1.35rem;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--fe-border) 82%, transparent);
  border-radius: 36% 64% 42% 58% / 52% 42% 58% 48%;
  background: color-mix(in srgb, var(--fe-surface) 86%, var(--ds-secondary) 14%);
  box-shadow: 0 18px 38px -30px color-mix(in srgb, var(--fe-text) 48%, transparent);
}

.formation-editorial-duo-card__portrait img {
  display: block;
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
}

.formation-editorial-duo-card__eyebrow {
  position: relative;
  color: var(--ds-primary);
  font-size: .78rem;
  font-weight: 850;
  letter-spacing: .11em;
  text-transform: uppercase;
}

.formation-editorial-duo-card__heading {
  position: relative;
  display: flex;
  gap: .9rem;
  align-items: center;
  justify-content: space-between;
  margin: .75rem 0 .35rem;
}

.formation-editorial-duo-card h3 {
  margin: 0;
  color: var(--fe-text);
  font-size: clamp(1.55rem, 3vw, 2.15rem);
  line-height: 1.14;
}

.formation-editorial-duo-card__socials {
  display: inline-flex;
  gap: .45rem;
  align-items: center;
  flex: 0 0 auto;
}

.formation-editorial-duo-card__socials a {
  display: inline-flex;
  width: 2.25rem;
  height: 2.25rem;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--ds-primary) 28%, var(--fe-border));
  border-radius: var(--fe-radius-pill);
  background: color-mix(in srgb, var(--fe-surface) 84%, var(--ds-primary) 10%);
  color: color-mix(in srgb, var(--ds-primary) 82%, var(--fe-text));
  transition: transform var(--fe-motion-fast) var(--fe-ease), background var(--fe-motion-fast) var(--fe-ease);
}

.formation-editorial-duo-card__socials a:hover { transform: translateY(-1px); background: color-mix(in srgb, var(--fe-surface) 72%, var(--ds-primary) 18%); }
.formation-editorial-duo-card__socials svg { width: 1rem; height: 1rem; }

.formation-editorial-duo-card__affiliation {
  position: relative;
  margin: 0;
  color: color-mix(in srgb, var(--fe-text) 72%, transparent);
  font-weight: 750;
}

.formation-editorial-duo-card__affiliation a {
  color: var(--ds-primary);
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: .2em;
}

.formation-editorial-duo-card__description {
  position: relative;
  margin: 1.2rem 0 0;
  color: var(--fe-text-muted);
  font-size: 1.05rem;
  line-height: 1.75;
}

.formation-editorial-duo-card__focus {
  position: relative;
  display: grid;
  gap: .7rem;
  margin: 1.35rem 0 0;
  padding: 0;
  list-style: none;
  color: color-mix(in srgb, var(--fe-text) 82%, transparent);
}

.formation-editorial-duo-card__focus li {
  display: flex;
  gap: .65rem;
  align-items: center;
  line-height: 1.45;
}

.formation-editorial-duo-card__focus svg {
  width: 1rem;
  height: 1rem;
  flex: 0 0 auto;
  color: var(--ds-secondary);
}

.formation-editorial-duo-card__link {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: .45rem;
  margin-top: 1.4rem;
  color: var(--ds-primary);
  font-weight: 800;
  text-decoration: none;
}

.formation-editorial-duo-card__link:hover { text-decoration: underline; text-underline-offset: .22em; }
.formation-editorial-duo-card__link svg { width: .95rem; height: .95rem; }

.formation-editorial-stepper {
  position: relative;
  display: grid;
  gap: 2rem;
  max-width: 48rem;
  margin: 0 auto;
  padding: 0;
  list-style: none;
}

.formation-editorial-stepper::before {
  content: '';
  position: absolute;
  bottom: 2.25rem;
  left: 1.55rem;
  top: 2.25rem;
  width: 1px;
  background: linear-gradient(to bottom, color-mix(in srgb, var(--ds-primary) 16%, transparent), color-mix(in srgb, var(--ds-primary) 36%, transparent), color-mix(in srgb, var(--ds-primary) 16%, transparent));
}

.formation-editorial-stepper-item {
  position: relative;
  display: grid;
  grid-template-columns: 3.1rem minmax(0, 1fr);
  gap: 1.25rem;
  align-items: start;
}

.formation-editorial-stepper-marker {
  position: relative;
  z-index: 1;
  display: inline-flex;
  width: 3.1rem;
  height: 3.1rem;
  align-items: center;
  justify-content: center;
  border: 1px solid color-mix(in srgb, var(--ds-primary) 30%, var(--fe-border));
  border-radius: var(--fe-radius-pill);
  background: color-mix(in srgb, var(--fe-surface) 90%, var(--ds-primary) 10%);
  box-shadow: 0 0 0 .45rem color-mix(in srgb, var(--fe-bg-muted) 74%, var(--fe-bg));
  color: var(--ds-primary);
  font-size: 1rem;
  font-weight: 700;
}

.formation-editorial-stepper-content {
  border: 1px solid color-mix(in srgb, var(--fe-border) 74%, transparent);
  border-radius: calc(var(--fe-radius-card) - .45rem);
  background: color-mix(in srgb, var(--fe-surface) 72%, transparent);
  padding: 1.35rem 1.5rem;
  text-align: left;
  box-shadow: 0 16px 42px -38px color-mix(in srgb, var(--fe-text) 42%, transparent);
}

.formation-editorial-stepper-content h3 {
  margin: 0 0 .55rem;
  color: var(--fe-text);
  font-size: clamp(1.12rem, 1.7vw, 1.35rem);
  line-height: 1.25;
}

.formation-editorial-stepper-content p {
  margin: 0;
  color: color-mix(in srgb, var(--fe-text) 82%, transparent);
  font-size: 1.0625rem;
  line-height: 1.7;
}

.formation-editorial-testimonial { padding: 6rem 0; text-align: center; }
.formation-editorial-container--reviews { width: min(100%, 76rem); }
.formation-editorial-section-heading--review { margin-bottom: 2.25rem; }
.formation-editorial-section-heading--review h2 { max-width: min(100%, 42rem); margin-inline: auto; }
.formation-editorial-review-grid {
  display: grid;
  gap: 1.2rem;
  align-items: stretch;
}
.formation-editorial-review-grid--count-1 { max-width: 44rem; margin: 0 auto; }
.formation-editorial-review-grid--count-2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.formation-editorial-review-grid--count-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.formation-editorial-review-card {
  display: flex;
  min-height: 100%;
  flex-direction: column;
  border: 1px solid color-mix(in srgb, var(--fe-border) 76%, transparent);
  border-radius: calc(var(--fe-radius-card) + .15rem);
  background: linear-gradient(180deg, color-mix(in srgb, var(--fe-surface) 96%, transparent), color-mix(in srgb, var(--fe-sand) 34%, var(--fe-surface)));
  padding: clamp(1.45rem, 3vw, 2rem);
  text-align: left;
  box-shadow: 0 20px 58px -50px color-mix(in srgb, var(--fe-text) 36%, transparent);
}
.formation-editorial-review-card__header {
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1.35rem;
}
.formation-editorial-review-card__avatar {
  width: 4.75rem;
  height: 4.75rem;
  border: 6px solid color-mix(in srgb, var(--fe-surface) 92%, var(--fe-sand));
  border-radius: 999px;
  object-fit: cover;
  box-shadow: 0 16px 32px -24px color-mix(in srgb, var(--fe-text) 48%, transparent);
}
.formation-editorial-review-card__source-row {
  display: flex;
  flex: 1;
  flex-wrap: wrap;
  gap: .55rem .85rem;
  align-items: center;
  justify-content: space-between;
}
.formation-editorial-review-card__source {
  display: inline-flex;
  min-height: 2.2rem;
  align-items: center;
  border: 1px solid color-mix(in srgb, var(--ds-primary) 22%, transparent);
  border-radius: var(--fe-radius-pill);
  background: color-mix(in srgb, var(--ds-primary) 6%, var(--fe-surface));
  padding: .42rem .75rem;
  color: color-mix(in srgb, var(--ds-primary) 76%, var(--fe-text));
  font-size: .8rem;
  font-weight: 800;
  letter-spacing: .08em;
  text-transform: uppercase;
}
.formation-editorial-review-card__link {
  display: inline-flex;
  min-height: 2.2rem;
  align-items: center;
  gap: .36rem;
  border-radius: var(--fe-radius-pill);
  color: color-mix(in srgb, var(--fe-text) 70%, transparent);
  font-size: .9rem;
  font-weight: 750;
  text-decoration: none;
}
.formation-editorial-review-card__link:hover { color: var(--fe-text); text-decoration: underline; text-underline-offset: .22em; }
.formation-editorial-review-card__link svg { width: .95rem; height: .95rem; }
.formation-editorial-review-card blockquote {
  margin: 0;
  color: color-mix(in srgb, var(--fe-text) 92%, transparent);
  font-family: var(--font-family-sans, 'Nunito', ui-sans-serif, system-ui, sans-serif);
  font-size: clamp(1.02rem, 1.35vw, 1.16rem);
  font-weight: 520;
  letter-spacing: -0.012em;
  line-height: 1.72;
}
.formation-editorial-review-grid--count-1 .formation-editorial-review-card { text-align: center; }
.formation-editorial-review-grid--count-1 .formation-editorial-review-card__header { justify-content: center; }
.formation-editorial-review-grid--count-1 .formation-editorial-review-card__source-row { justify-content: center; }
.formation-editorial-review-grid--count-1 .formation-editorial-review-card blockquote { max-width: 35rem; margin: 0 auto; font-size: clamp(1.1rem, 1.8vw, 1.35rem); }
.formation-editorial-review-card blockquote p { margin: 0; }
.formation-editorial-review-card footer {
  display: grid;
  gap: .3rem;
  margin-top: auto;
  padding-top: 1.35rem;
  border-top: 1px solid color-mix(in srgb, var(--fe-border) 62%, transparent);
}
.formation-editorial-review-card footer strong {
  color: var(--fe-text);
  font-size: 1rem;
  font-weight: 850;
}
.formation-editorial-review-card footer span {
  color: color-mix(in srgb, var(--fe-text) 70%, transparent);
  font-size: .92rem;
  line-height: 1.5;
}
@media (max-width: 56rem) {
  .formation-editorial-section-heading--review h2 { font-size: clamp(2rem, 9vw, 2.75rem); }
  .formation-editorial-review-grid--count-2,
  .formation-editorial-review-grid--count-3 { grid-template-columns: 1fr; }
}

.formation-editorial-calendar { display: grid; gap: 2rem; align-items: start; }
.formation-editorial-calendar h2 { margin: 0 0 1rem; font-size: clamp(2rem, 4vw, 3.15rem); line-height: 1.18; }
.formation-editorial-calendar p { color: var(--fe-text-muted); line-height: 1.75; }
.formation-editorial-calendar ul { display: grid; gap: .75rem; margin: 1.5rem 0 0; padding: 0; list-style: none; color: var(--fe-text-muted); }
.formation-editorial-calbox { overflow: hidden; border: 0; border-radius: var(--fe-radius-card); background: var(--fe-surface); box-shadow: var(--fe-shadow-soft); }
.cal-script-booker { --cal-booker-height: var(--cal-booker-min-height, 720px); --cal-booker-mobile-height: min(var(--cal-booker-min-height, 720px), 70vh); }

.formation-editorial-faq { padding: 6rem 0; }
.formation-editorial-faq h2 { margin-bottom: 3rem; text-align: center; }

.formation-editorial-final { position: relative; overflow: hidden; padding: 8rem 0; text-align: center; }
.formation-editorial-final::before { top: 50%; left: 50%; width: 38rem; height: 38rem; transform: translate(-50%, -50%); background: color-mix(in srgb, var(--ds-secondary) 18%, transparent); }
.formation-editorial-final .formation-editorial-container { position: relative; z-index: 2; }
.formation-editorial-final p { margin: 1.5rem auto 2.5rem; color: var(--fe-text-muted); font-size: 1.08rem; font-weight: 300; line-height: 1.75; }

.formation-editorial-page--formation-notion-v2 .formation-editorial-final--with-phone {
  min-height: 30rem;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-final-phone {
  position: absolute;
  right: -5px;
  bottom: -1.35rem;
  z-index: 1;
  width: clamp(10rem, 28vw, 18rem);
  margin: 0;
  pointer-events: none;
  opacity: .9;
  transform: rotate(-2deg);
  transform-origin: 50% 100%;
  filter: drop-shadow(0 24px 34px color-mix(in srgb, var(--fe-text) 18%, transparent));
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-final-phone::before {
  content: '';
  position: absolute;
  inset: -8% -12% 18% -10%;
  z-index: 0;
  border-radius: 48% 52% 44% 56% / 38% 44% 56% 62%;
  background:
    radial-gradient(circle at 38% 24%, color-mix(in srgb, var(--fe-surface) 72%, transparent), transparent 58%),
    radial-gradient(circle at 54% 50%, color-mix(in srgb, var(--ds-primary) 14%, transparent), transparent 64%);
  opacity: .76;
}

.formation-editorial-page--formation-notion-v2 .formation-editorial-final-phone picture,
.formation-editorial-page--formation-notion-v2 .formation-editorial-final-phone img {
  position: relative;
  z-index: 1;
  display: block;
  width: 100%;
  height: auto;
}

@media (min-width: 768px) {
  .formation-editorial-before-after { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6rem; }
  .formation-editorial-checklist { grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 2.75rem; }
  .formation-editorial-checklist li:nth-last-child(-n + 2) { border-bottom: 0; }
  .formation-editorial-module-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .formation-editorial-duo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .formation-editorial-pricing { grid-template-columns: minmax(16rem, .72fr) minmax(0, 1.28fr); }
  .formation-editorial-calendar { grid-template-columns: minmax(0, .8fr) minmax(0, 1.2fr); }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement-layout { text-align: left; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement { --fe-ornament-top: 3rem; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual { right: max(2rem, calc((100vw - 64rem) / 2 + 1rem)); width: clamp(7rem, 10vw, 9rem); }
}

@media (min-width: 960px) {
  .formation-editorial-hero--with-media .formation-editorial-guide-card {
    transform: translateX(4rem);
  }
}

@media (max-width: 767px) {
  .formation-editorial-hero { padding-top: 2.25rem; }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-hero h1 { font-size: clamp(2.1rem, 9vw, 2.85rem); }
  .formation-editorial-actions { align-items: stretch; }
  .formation-editorial-cta { width: 100%; }
  .formation-editorial-band, .formation-editorial-testimonial, .formation-editorial-faq { padding: 4.5rem 0; }
  .formation-editorial-statement, .formation-editorial-final { padding: 6rem 0; }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-calendar { gap: 1.5rem; }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-calendar h2 { font-size: clamp(1.85rem, 8vw, 2.35rem); }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-calendar p { line-height: 1.65; }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-calbox { border-radius: 1.5rem; }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .cal-script-booker { --cal-booker-height: var(--cal-booker-mobile-height); }
  :is(.formation-editorial-page--formation-communication-ia-v1, .formation-editorial-page--integration-notion-v1, .formation-editorial-page--coaching-notion-v1) .formation-editorial-final { padding-top: 5rem; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement { padding-top: 7.75rem; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement { --fe-ornament-top: 4.15rem; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-statement-visual { right: 1.25rem; }
  .formation-editorial-pricing__amount { font-size: clamp(2.25rem, 11vw, 3rem); }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-final--with-phone { min-height: 32rem; padding-bottom: 12rem; }
  .formation-editorial-page--formation-notion-v2 .formation-editorial-final-phone { right: -5px; bottom: -1rem; width: min(48vw, 12.5rem); opacity: .82; }
}
}
`

const renderEditorialSection = (section: ProductPageSection, product: ShopProduct, sections: ProductPageSection[], index: number) => {
  if (section.enabled === false) return null
  const delay = index * 70

  if (section.type === 'hero') {
    const heroMedia = section.media?.src ? section.media : null

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className={`formation-editorial-hero ${heroMedia ? 'formation-editorial-hero--with-media' : ''}`}>
          <div className="formation-editorial-container">
            <div className="formation-editorial-hero-shell">
              <div className="formation-editorial-hero-content">
                {section.content.eyebrow && <span className="formation-editorial-pill">{section.content.eyebrow}</span>}
                <h1>{section.content.title}</h1>
                <p>{section.content.subtitle}</p>
                {section.content.microCopy && <span className="formation-editorial-microcopy">{section.content.microCopy}</span>}
                <div className="formation-editorial-actions">
                  {section.content.ctaPrimary && <EditorialCta cta={section.content.ctaPrimary} product={product} sections={sections} />}
                  {section.content.ctaSecondary && <EditorialCta cta={section.content.ctaSecondary} product={product} sections={sections} variant="secondary" />}
                </div>
              </div>
              {heroMedia && (
                <figure className="formation-editorial-guide-card">
                  <img src={heroMedia.src} alt={heroMedia.alt} width="1122" height="1402" loading="eager" decoding="async" fetchPriority="high" />
                  <figcaption>
                    <strong>Accompagné par Jérémie</strong>
                    <span>Formateur &amp; Ambassadeur Notion · Une méthode calme pour construire un espace Notion simple, utile et durable.</span>
                  </figcaption>
                </figure>
              )}
            </div>
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'beforeAfter') {
    const beforeLabel = section.content.beforeLabel ?? 'Avant : ça chauffe dans Notion'
    const afterLabel = section.content.afterLabel ?? 'Après : ça respire enfin'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="formation-editorial-band formation-editorial-band--sand">
          <div className="formation-editorial-container formation-editorial-before-after">
            <div>
              <h2 className="formation-editorial-kicker formation-editorial-kicker--muted">{beforeLabel}</h2>
              <ul className="formation-editorial-list">
                {section.content.items.map(item => (
                  <li key={item.before}><span className="formation-editorial-dot" aria-hidden="true" /><p>{item.before}</p></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="formation-editorial-kicker">{afterLabel}</h2>
              <ul className="formation-editorial-list">
                {section.content.items.map(item => (
                  <li key={item.after}><CheckCircle2 className="formation-editorial-check" aria-hidden="true" /><p>{item.after}</p></li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'bulletList') {
    const isPhilosophy = section.id === 'gentle_philosophy'
    const isChecklist = section.content.display === 'checklist'
    const isPricing = section.content.display === 'pricing'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className={isPhilosophy ? 'formation-editorial-statement' : `formation-editorial-band ${isChecklist ? 'formation-editorial-band--checklist' : ''} ${isPricing ? 'formation-editorial-band--pricing' : ''}`}>
          <div className={`formation-editorial-container ${isChecklist || isPricing ? '' : 'formation-editorial-container--narrow'}`}>
            {isPhilosophy && <Sparkles className="mx-auto mb-8 h-8 w-8 opacity-20" aria-hidden="true" />}
            <h2 className={isPricing ? 'formation-editorial-pricing__title' : undefined}>{section.content.title}</h2>
            {isPhilosophy ? (
              <div className="formation-editorial-statement-layout">
                <figure className="formation-editorial-statement-visual" aria-hidden="true">
                  <span className="formation-editorial-statement-visual-ring" />
                  <img src="/covers/shop/soft-offers/formation-notion-philosophy.webp" alt="" width="720" height="900" loading="lazy" decoding="async" />
                </figure>
                <ul>
                  {section.content.items.map(item => {
                    const [principle, detail] = item.split(' — ')

                    return (
                      <li className="formation-editorial-principle" key={item}>
                        {detail ? (
                          <>
                            <strong>{principle}</strong>
                            <span>{detail}</span>
                          </>
                        ) : item}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : isPricing ? (
              <div className="formation-editorial-pricing">
                <div className="formation-editorial-pricing__price">
                  <span className="formation-editorial-pricing__eyebrow">{section.content.priceEyebrow ?? 'Budget indicatif'}</span>
                  <p className="formation-editorial-pricing__amount">{section.content.priceLabel}</p>
                  {section.content.priceSubtext && <p className="formation-editorial-pricing__subtext">{section.content.priceSubtext}</p>}
                  {section.content.note && <p className="formation-editorial-pricing__note">{section.content.note}</p>}
                  {section.content.ctaInline && (
                    <div className="formation-editorial-pricing__action">
                      <EditorialCta cta={section.content.ctaInline} product={product} sections={sections} />
                    </div>
                  )}
                </div>
                <ul className="formation-editorial-pricing__details">
                  {section.content.items.map(item => (
                    <li key={item}><CheckCircle2 aria-hidden="true" /><span>{item}</span></li>
                  ))}
                </ul>
              </div>
            ) : isChecklist ? (
              <ul className="formation-editorial-checklist">
                {section.content.items.map(item => (
                  <li key={item}><CheckCircle2 aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
            ) : (
              <ul>
                {section.content.items.map(item => <li key={item}>{item}</li>)}
              </ul>
            )}
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'modules') {
    const isFormat = section.id === 'offer_format'
    const useVerticalStepper = section.content.display === 'stepper' || (product.slug === 'formation-notion' && isFormat)
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className={`formation-editorial-band ${isFormat ? 'formation-editorial-band--soft' : 'formation-editorial-band--white'}`}>
          <div className="formation-editorial-container">
            <div className="formation-editorial-section-heading"><h2>{section.content.title}</h2></div>
            {useVerticalStepper ? (
              <EditorialVerticalStepper items={section.content.items} />
            ) : (
              <div className="formation-editorial-module-grid">
                {section.content.items.map((item, i) => (
                  <article className="formation-editorial-module-card" key={item.title}>
                    <span className="formation-editorial-module-number">{i + 1}</span>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            )}
            {section.content.ctaInline && (
              <div className="formation-editorial-actions">
                <EditorialCta cta={section.content.ctaInline} product={product} sections={sections} />
              </div>
            )}
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'duoInstructors') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="formation-editorial-duo formation-editorial-band formation-editorial-band--white">
          <div className="formation-editorial-container">
            <div className="formation-editorial-section-heading formation-editorial-section-heading--duo">
              <h2>{section.content.title}</h2>
              {section.content.intro && <p>{section.content.intro}</p>}
            </div>
            <div className="formation-editorial-duo-grid">
              {section.content.members.map(member => (
                <article className="formation-editorial-duo-card" key={member.name}>
                  {member.photo && (
                    <picture className="formation-editorial-duo-card__portrait">
                      {member.photoWebp && <source srcSet={member.photoWebp} type="image/webp" />}
                      <img src={member.photo} alt={member.photoAlt ?? `Portrait de ${member.name}`} loading="lazy" decoding="async" />
                    </picture>
                  )}
                  <div className="formation-editorial-duo-card__eyebrow">{member.role}</div>
                  <div className="formation-editorial-duo-card__heading">
                    <h3>{member.name}</h3>
                    {member.socialLinks?.length ? (
                      <div className="formation-editorial-duo-card__socials" aria-label={`Liens sociaux de ${member.name}`}>
                        {member.socialLinks.map(link => (
                          <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer" aria-label={link.label} title={link.label}>
                            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                              <path fill="currentColor" d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.42v1.57h.05a3.75 3.75 0 0 1 3.37-1.85c3.61 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.41a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.04H3.54V8.98H7.1v11.47Z" />
                            </svg>
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  {member.affiliation && (
                    <p className="formation-editorial-duo-card__affiliation">
                      {member.affiliationLink ? (
                        <>
                          {member.affiliation.replace(member.affiliationLink.label, '')}
                          <a href={member.affiliationLink.href} target="_blank" rel="noopener noreferrer">{member.affiliationLink.label}</a>
                        </>
                      ) : member.affiliation}
                    </p>
                  )}
                  <p className="formation-editorial-duo-card__description">{member.description}</p>
                  <ul className="formation-editorial-duo-card__focus">
                    {member.focus.map(item => (
                      <li key={item}><CheckCircle2 aria-hidden="true" />{item}</li>
                    ))}
                  </ul>
                  {member.link && (
                    <a className="formation-editorial-duo-card__link" href={member.link.href} target="_blank" rel="noopener noreferrer">
                      {member.link.label}
                      <ExternalLink aria-hidden="true" />
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'testimonials') {
    if (section.content.source.mode === 'manual' && section.content.items?.length) {
      const items = section.content.items
      const reviewCount = Math.min(items.length, 3)
      return (
        <RevealWrapper key={section.id} delay={delay}>
          <section id={section.id} className="formation-editorial-testimonial">
            <div className="formation-editorial-container formation-editorial-container--reviews">
              <div className="formation-editorial-section-heading formation-editorial-section-heading--review"><h2>{section.content.title}</h2></div>
              <div className={`formation-editorial-review-grid formation-editorial-review-grid--count-${reviewCount}`}>
                {items.slice(0, 3).map(item => (
                  <EditorialClientReview
                    key={`${item.author}-${item.sourceUrl ?? item.quote}`}
                    quote={item.quote}
                    author={item.author}
                    role={item.role}
                    photo={item.photo}
                    sourceLabel={item.sourceLabel}
                    sourceUrl={item.sourceUrl}
                  />
                ))}
              </div>
            </div>
          </section>
        </RevealWrapper>
      )
    }

    return renderSection(section, product, sections, index)
  }

  if (section.type === 'calendarCtb') {
    const hasEmbed = !!section.content.calEmbedUrl?.trim()
    const embedSrc = hasEmbed
      ? section.content.calEmbedUrl!.includes('?')
        ? `${section.content.calEmbedUrl}&embed=1`
        : `${section.content.calEmbedUrl}?embed=1`
      : null

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="formation-editorial-band formation-editorial-band--sand">
          <div className="formation-editorial-container formation-editorial-calendar">
            <div>
              <h2>{section.content.title}</h2>
              <p>{section.content.description}</p>
              {section.content.bullets && (
                <ul>
                  {section.content.bullets.map(bullet => (
                    <li key={bullet} className="flex gap-2"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" /><span>{bullet}</span></li>
                  ))}
                </ul>
              )}
              {section.content.ctaFallback && <div className="mt-8"><EditorialCta cta={section.content.ctaFallback} product={product} sections={sections} variant="text" /></div>}
            </div>
            <div className="formation-editorial-calbox">
              {section.content.calLink ? (
                <CalScriptBooker calLink={section.content.calLink} namespace={section.content.calNamespace} minHeight={section.content.embedMinHeight} fallbackHref={section.content.ctaFallback?.action === 'url' ? section.content.ctaFallback.href : undefined} />
              ) : embedSrc ? (
                <iframe
                  src={embedSrc}
                  title={section.content.embedTitle}
                  className="w-full"
                  style={{ minHeight: section.content.embedMinHeight, border: 0 }}
                  loading="lazy"
                />
              ) : (
                <div className="flex min-h-[420px] items-center justify-center p-8 text-center text-sm">L’agenda ne peut pas s’afficher ici pour le moment.</div>
              )}
            </div>
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'faq') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="formation-editorial-faq formation-editorial-band--soft">
          <div className="formation-editorial-container formation-editorial-container--narrow">
            <FaqAccordionIsland title={section.content.title} items={section.content.items} withJsonLd />
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'finalCta') {
    const hasFormationNotionPhone = product.slug === 'formation-notion' && section.id === 'final_cta'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className={`formation-editorial-final ${hasFormationNotionPhone ? 'formation-editorial-final--with-phone' : ''}`}>
          <div className="formation-editorial-container formation-editorial-container--final">
            <h2>{section.content.title}</h2>
            <p>{section.content.description}</p>
            <EditorialCta cta={section.content.ctaPrimary} product={product} sections={sections} />
          </div>
          {hasFormationNotionPhone && (
            <figure className="formation-editorial-final-phone" aria-hidden="true">
              <picture>
                <source srcSet="/covers/shop/soft-offers/formation-notion-final-jeremie-phone.webp" type="image/webp" />
                <img src="/covers/shop/soft-offers/formation-notion-final-jeremie-phone.jpg" alt="" width="620" height="775" loading="lazy" decoding="async" />
              </picture>
            </figure>
          )}
        </section>
      </RevealWrapper>
    )
  }

  return renderSection(section, product, sections, index)
}

const renderSection = (section: ProductPageSection, product: ShopProduct, sections: ProductPageSection[], index: number) => {
  if (section.enabled === false) return null
  const delay = index * 80

  // ─── HERO ────────────────────────────────────────────────────────────────
  if (section.type === 'hero') {
    const hasHeroMedia = !!(section.media && (section.media.src || section.media.placeholder === false))

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="pt-20 pb-20 md:pt-28 md:pb-28">
          <div className="mb-10 flex items-center gap-3">
            <a
              href="/shop"
              className="rounded-full border p-2.5 transition-opacity hover:opacity-60"
              style={{
                borderColor: 'var(--shop-border-subtle)',
                backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
                color: 'var(--shop-text-muted)',
              }}
            >
              <X className="h-4 w-4" />
            </a>
            <span className="text-sm" style={{ color: 'var(--shop-text-subtle)' }}>Retour au shop</span>
          </div>

          <div className="grid gap-10 md:grid-cols-[minmax(0,7fr)_minmax(0,3fr)] md:items-center">
            <div className="max-w-2xl">
              {section.content.eyebrow && (
                <span
                  className="mb-6 inline-block rounded-full px-4 py-1.5 text-xs font-bold tracking-[0.18em] uppercase"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--shop-accent-main) 12%, transparent)',
                    color: 'var(--shop-accent-main)',
                    border: '1px solid color-mix(in srgb, var(--shop-accent-main) 25%, transparent)',
                  }}
                >
                  {section.content.eyebrow}
                </span>
              )}

              <h1
                className="text-4xl font-extrabold leading-[1.1] tracking-tight md:text-5xl lg:text-6xl"
                style={{ color: 'var(--shop-text-primary)' }}
              >
                {section.content.title}
              </h1>

              <p
                className="mt-6 text-lg leading-relaxed md:text-xl"
                style={{ color: 'var(--shop-text-muted)' }}
              >
                {section.content.subtitle}
              </p>

              {section.content.microCopy && (
                <p className="mt-3 text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
                  {section.content.microCopy}
                </p>
              )}

              <div className="mt-10 flex flex-wrap items-center gap-4">
                {section.content.ctaPrimary && (
                  <CtaButton cta={section.content.ctaPrimary} product={product} sections={sections} variant="primary" size="lg" />
                )}
                {section.content.ctaSecondary && (
                  <CtaButton cta={section.content.ctaSecondary} product={product} sections={sections} variant="secondary" size="lg" />
                )}
              </div>
            </div>

            {hasHeroMedia && (
              <div className="mx-auto w-full max-w-[240px] md:mx-0">
                <img
                  src={section.media?.src ?? product.cover}
                  alt={section.media?.alt ?? `${product.title} visuel`}
                  className="mx-auto h-auto w-full max-w-[210px] drop-shadow-[0_18px_32px_rgba(76,55,173,0.22)]"
                  loading="lazy"
                />
              </div>
            )}
          </div>
        </section>
      </RevealWrapper>
    )
  }

  // ─── BULLET LIST ─────────────────────────────────────────────────────────
  if (section.type === 'bulletList') {
    const isTinted = section.id === 'for_whom' || section.id === 'proofs'
    const Icon = section.id === 'proofs' ? Star : CheckCircle2

    const content = (
      <section id={section.id} className={isTinted ? 'px-6 py-8 md:px-8 md:py-10' : 'py-14 md:py-20'}>
        <SectionHeading title={section.content.title} />
        <ul className="mt-8 grid gap-4 md:grid-cols-2">
          {section.content.items.map((item) => (
            <li key={item} className="flex items-start gap-3 text-base" style={{ color: 'var(--shop-text-muted)' }}>
              <Icon className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--shop-accent-main)' }} />
              <span className="leading-relaxed">{item}</span>
            </li>
          ))}
        </ul>
      </section>
    )

    return (
      <RevealWrapper key={section.id} delay={delay}>
        {isTinted ? (
          <BleedBand className="py-2 md:py-3">
            <div
              className="overflow-hidden rounded-[2rem] border"
              style={{
                backgroundColor: 'var(--shop-surface-2)',
                borderColor: 'var(--shop-border-subtle)',
              }}
            >
              {content}
            </div>
          </BleedBand>
        ) : content}
      </RevealWrapper>
    )
  }

  // ─── BEFORE / AFTER ──────────────────────────────────────────────────────
  if (section.type === 'beforeAfter') {
    const beforeLabel = section.content.beforeLabel ?? 'Avant'
    const afterLabel = section.content.afterLabel ?? 'Après'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="py-14 md:py-20">
          <SectionHeading title={section.content.title} centered />
          <div className="mt-10 grid gap-3 md:grid-cols-3">
            {section.content.items.map((item) => (
              <div
                key={`${item.before}-${item.after}`}
                className="overflow-hidden rounded-3xl"
                style={{
                  backgroundColor: 'var(--shop-surface-2)',
                  border: '1px solid var(--shop-border-subtle)',
                }}
              >
                <div className="px-5 pt-5 pb-4">
                  <div
                    className="mb-1 text-xs font-bold uppercase tracking-widest"
                    style={{ color: 'var(--shop-text-subtle)' }}
                  >
                    {beforeLabel}
                  </div>
                  <div
                    className="text-base font-medium line-through opacity-60"
                    style={{ color: 'var(--shop-text-muted)' }}
                  >
                    {item.before}
                  </div>
                </div>
                <div
                  className="px-5 pt-4 pb-5"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--shop-accent-main) 8%, transparent)',
                    borderTop: '1px solid color-mix(in srgb, var(--shop-accent-main) 15%, transparent)',
                  }}
                >
                  <div
                    className="mb-1 text-xs font-bold uppercase tracking-widest"
                    style={{ color: 'var(--shop-accent-main)' }}
                  >
                    {afterLabel}
                  </div>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--shop-accent-main)' }} />
                    <span className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
                      {item.after}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </RevealWrapper>
    )
  }

  // ─── MODULES ─────────────────────────────────────────────────────────────
  if (section.type === 'modules') {
    const useVerticalStepper = section.content.display === 'stepper'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <BleedBand className="py-12 md:py-16">
          <div
            className="rounded-[2rem] border p-6 md:p-10"
            style={{
              backgroundColor: 'var(--shop-surface-2)',
              borderColor: 'var(--shop-border-subtle)',
            }}
          >
            <section id={section.id}>
              <SectionHeading title={section.content.title} centered />
              {useVerticalStepper ? (
                <div className="mt-10">
                  <EditorialVerticalStepper items={section.content.items} />
                </div>
              ) : (
                <div className="mt-10 grid gap-4 md:grid-cols-2">
                  {section.content.items.map((item, i) => (
                    <div
                      key={item.title}
                      className="rounded-3xl p-6"
                      style={{
                        backgroundColor: 'var(--shop-surface-1)',
                        border: '1px solid var(--shop-border-subtle)',
                        boxShadow: 'var(--shop-shadow-card)',
                      }}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold"
                          style={{
                            backgroundColor: 'color-mix(in srgb, var(--shop-accent-main) 15%, transparent)',
                            color: 'var(--shop-accent-main)',
                          }}
                        >
                          {i + 1}
                        </span>
                        <div>
                          <h3 className="font-bold" style={{ color: 'var(--shop-text-primary)' }}>
                            {item.title}
                          </h3>
                          <p
                            className="mt-1.5 text-sm leading-relaxed"
                            style={{ color: 'var(--shop-text-muted)' }}
                          >
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {section.content.ctaInline && (
                <div className="mt-10 text-center">
                  <CtaButton cta={section.content.ctaInline} product={product} sections={sections} variant="primary" size="lg" />
                </div>
              )}
            </section>
          </div>
        </BleedBand>
      </RevealWrapper>
    )
  }

  // ─── FAQ ─────────────────────────────────────────────────────────────────
  if (section.type === 'faq') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="py-14 md:py-20">
          <FaqAccordionIsland
            title={section.content.title}
            items={section.content.items}
            withJsonLd
          />
        </section>
      </RevealWrapper>
    )
  }

  // ─── TESTIMONIALS ────────────────────────────────────────────────────────
  if (section.type === 'testimonials') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <TestimonialsSection
          sectionId={section.id}
          title={section.content.title}
          offerSlugs={product.slug ? [product.slug] : []}
          offerTypes={product.offerType ? [product.offerType as string] : []}
          limit={((section.content.source as any).limit ?? 6)}
        />
      </RevealWrapper>
    )
  }

  // ─── CALENDAR CTB ────────────────────────────────────────────────────────
  if (section.type === 'calendarCtb') {
    const hasEmbed = !!section.content.calEmbedUrl?.trim()
    const hasCalLink = !!section.content.calLink?.trim()
    const embedSrc = hasEmbed
      ? section.content.calEmbedUrl!.includes('?')
        ? `${section.content.calEmbedUrl}&embed=1`
        : `${section.content.calEmbedUrl}?embed=1`
      : null

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <BleedBand className="py-12 md:py-16">
          <section
            id={section.id}
            className="grid gap-8 rounded-[2rem] border p-6 md:grid-cols-[1fr_1.2fr] md:items-start md:p-10"
            style={{
              backgroundColor: 'var(--shop-surface-2)',
              borderColor: 'var(--shop-border-subtle)',
            }}
          >
            <div>
              <SectionHeading title={section.content.title} />
              <p className="mt-4 text-base leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
                {section.content.description}
              </p>

              {section.content.bullets && section.content.bullets.length > 0 && (
                <ul className="mt-6 space-y-2">
                  {section.content.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2 text-sm" style={{ color: 'var(--shop-text-muted)' }}>
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--shop-accent-main)' }} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
              )}

              {section.content.note && (
                <p className="mt-5 text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
                  {section.content.note}
                </p>
              )}

              {section.content.ctaFallback && (
                <div className="mt-7">
                  <CtaButton cta={section.content.ctaFallback} product={product} sections={sections} variant="inline" />
                </div>
              )}
            </div>

            <div
              className="overflow-hidden rounded-3xl"
              style={{
                backgroundColor: 'var(--shop-surface-1)',
                border: 0,
                boxShadow: 'var(--shop-shadow-card)',
              }}
            >
              {hasCalLink ? (
                <CalScriptBooker
                  calLink={section.content.calLink!}
                  namespace={section.content.calNamespace}
                  minHeight={section.content.embedMinHeight}
                  fallbackHref={section.content.ctaFallback?.action === 'url' ? section.content.ctaFallback.href : undefined}
                />
              ) : embedSrc ? (
                <iframe
                  src={embedSrc}
                  title={section.content.embedTitle}
                  className="w-full"
                  style={{ minHeight: section.content.embedMinHeight, border: 0 }}
                  loading="lazy"
                />
              ) : (
                <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
                  <p className="text-sm" style={{ color: 'var(--shop-text-muted)' }}>
                    L’agenda ne peut pas s’afficher ici pour le moment.
                  </p>
                  {section.content.ctaFallback && (
                    <div className="mt-5">
                      <CtaButton cta={section.content.ctaFallback} product={product} sections={sections} variant="primary" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </section>
        </BleedBand>
      </RevealWrapper>
    )
  }

  // ─── BOOKING / FINAL CTA ─────────────────────────────────────────────────
  if (section.type === 'booking' || section.type === 'finalCta') {
    const isFinal = section.type === 'finalCta'
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <BleedBand className="py-12 md:py-16 text-center">
          <section
            id={section.type === 'booking' ? 'booking' : section.id}
            className="rounded-[2rem] border px-6 py-12 md:px-10 md:py-14"
            style={{
              backgroundColor: isFinal
                ? 'color-mix(in srgb, var(--shop-accent-main) 8%, var(--shop-surface-1))'
                : 'color-mix(in srgb, var(--shop-accent-soft) 50%, var(--shop-surface-2))',
              borderColor: 'color-mix(in srgb, var(--shop-accent-main) 18%, var(--shop-border-subtle))',
            }}
          >
            <h2
              className="mx-auto max-w-xl text-2xl font-bold md:text-3xl"
              style={{ color: 'var(--shop-text-primary)' }}
            >
              {section.content.title}
            </h2>
            <p
              className="mx-auto mt-4 max-w-md text-base leading-relaxed"
              style={{ color: 'var(--shop-text-muted)' }}
            >
              {section.content.description}
            </p>
            <div className="mt-8">
              <CtaButton cta={section.content.ctaPrimary} product={product} sections={sections} variant="primary" size="lg" />
            </div>
          </section>
        </BleedBand>
      </RevealWrapper>
    )
  }

  return null
}

export const DeclarativeProductDetailPage = ({ product, onBack }: DeclarativeProductDetailPageProps) => {
  const config = getProductPageConfig(product)
  if (!config) return null

  const useEditorialLayout = (config.layout ?? (config.offerType === 'formation' ? 'editorial' : 'standard')) === 'editorial'

  if (useEditorialLayout) {
    return (
      <AuthGateProvider>
        <div className={`formation-editorial-page formation-editorial-page--${config.pageId}`} style={{ cursor: 'auto' }}>
          <style>{editorialStyles}</style>
          <EditorialCloseButton onBack={onBack} />
          {config.sections.map((section, i) => renderEditorialSection(section, product, config.sections, i))}
        </div>
      </AuthGateProvider>
    )
  }

  return (
    <AuthGateProvider>
      <div
        className="no-scrollbar fixed inset-0 z-50 overflow-y-auto"
        style={{
          backgroundColor: 'var(--shop-page-bg)',
          color: 'var(--shop-text-primary)',
          cursor: 'none',
        }}
      >
        <div className="relative mx-auto max-w-5xl px-6 md:px-12">
          {config.sections.map((section, i) => renderSection(section, product, config.sections, i))}
        </div>
      </div>
    </AuthGateProvider>
  )
}
