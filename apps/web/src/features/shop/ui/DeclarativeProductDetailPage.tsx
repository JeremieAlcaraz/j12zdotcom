import { useEffect, useId, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { ShopProduct } from '@features/shop/model/types'
import { getProductPageConfig, type ProductPageCta, type ProductPageSection } from '@features/shop/content/productPageConfig'
import { TestimonialsSection } from '@features/shop/ui/sections/TestimonialsSection'
import { AuthGateProvider } from '@features/auth'
import FaqAccordionIsland from '@features/faq/islands/FaqAccordionIsland'
import { X, CheckCircle2, ArrowRight, Star, Quote, Sparkles, Coins, CircleHelp } from 'lucide-react'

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
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [isRedeemConfirmOpen, setIsRedeemConfirmOpen] = useState(false)
  const [isBrowser, setIsBrowser] = useState(false)
  const [coinBalance, setCoinBalance] = useState<number | null>(null)
  const [walletStatus, setWalletStatus] = useState<'idle' | 'loading' | 'ready' | 'unauth' | 'error'>('idle')

  useEffect(() => {
    setIsBrowser(typeof window !== 'undefined')
  }, [])

  useEffect(() => {
    if (cta.action !== 'redeemCoins') return

    let isMounted = true
    const loadWallet = async () => {
      setWalletStatus('loading')
      try {
        const res = await fetch('/api/me/wallet', { credentials: 'include' })
        if (res.status === 401) {
          if (isMounted) {
            setWalletStatus('unauth')
            setCoinBalance(null)
          }
          return
        }

        const json = await res.json().catch(() => ({}))
        if (!res.ok) throw new Error(json?.error ?? 'wallet_failed')

        if (isMounted) {
          const coins = Number(json?.data?.coinBalance ?? 0)
          setCoinBalance(Number.isFinite(coins) ? coins : 0)
          setWalletStatus('ready')
        }
      } catch (error) {
        console.error('[declarative-wallet]', error)
        if (isMounted) {
          setWalletStatus('error')
          setCoinBalance(null)
        }
      }
    }

    void loadWallet()
    return () => {
      isMounted = false
    }
  }, [cta.action])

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

  const canRedeem = (coinBalance ?? 0) >= 100

  const runRedeemCoins = async () => {
    if (isRedeeming || !canRedeem) return
    setIsRedeeming(true)
    try {
      const res = await fetch('/api/me/coins/redeem', {
        method: 'POST',
        credentials: 'include',
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data?.error ?? 'redeem_failed')

      const nextCoins = Number(data?.data?.coinBalance ?? (coinBalance ?? 100) - 100)
      setCoinBalance(Number.isFinite(nextCoins) ? nextCoins : Math.max((coinBalance ?? 100) - 100, 0))
      setWalletStatus('ready')
      setIsRedeemConfirmOpen(false)
      window.alert('✨ 1 Ticket Violet ajouté à ton wallet (100 Love Coins échangés).')
    } catch (error: any) {
      console.error('[declarative-redeem]', error)
      window.alert(error?.message ?? 'Impossible d\'échanger tes Love Coins pour le moment.')
    } finally {
      setIsRedeeming(false)
    }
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
    const disabled = walletStatus !== 'ready' || !canRedeem || isRedeeming
    const helperTitle =
      cta.helper ??
      (walletStatus === 'unauth'
        ? 'Connecte-toi pour voir ton solde Love Coins.'
        : 'Il faut 100 Love Coins pour obtenir 1 Ticket Violet.')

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
          {isRedeeming ? 'Échange…' : cta.label}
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
                  Tu vas échanger <strong>100 Love Coins</strong> contre <strong>1 Ticket Violet</strong>.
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
                    disabled={isRedeeming}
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
                    disabled={isRedeeming}
                  >
                    {isRedeeming ? 'Échange...' : 'Oui'}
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

const CalInlineEmbed = ({
  calLink,
  namespace,
  minHeight,
}: {
  calLink: string
  namespace: string
  minHeight: number
}) => {
  const reactId = useId()
  const elementId = `cal-inline-${reactId.replace(/[:]/g, '')}`

  useEffect(() => {
    const w = window as Window & { Cal?: any }

    ;((C: any, A: string, L: string) => {
      const push = (target: any, args: any[]) => {
        target.q.push(args)
      }
      const d = C.document

      C.Cal =
        C.Cal ||
        ((...calArgs: any[]) => {
          const cal = C.Cal
          const ar = calArgs

          if (!cal.loaded) {
            cal.ns = {}
            cal.q = cal.q || []
            const script = d.createElement('script')
            script.src = A
            script.async = true
            script.dataset.calEmbed = '1'
            d.head.appendChild(script)
            cal.loaded = true
          }

          if (ar[0] === L) {
            const api: any = (...apiArgs: any[]) => {
              push(api, apiArgs)
            }
            const namespaceArg = ar[1]
            api.q = api.q || []

            if (typeof namespaceArg === 'string') {
              cal.ns[namespaceArg] = cal.ns[namespaceArg] || api
              push(cal.ns[namespaceArg], ar)
              push(cal, ['initNamespace', namespaceArg])
            } else {
              push(cal, ar)
            }
            return
          }

          push(cal, ar)
        })
    })(window, 'https://app.cal.com/embed/embed.js', 'init')

    if (!w.Cal) return

    const css = getComputedStyle(document.documentElement)
    const brandLight = css.getPropertyValue('--ds-primary').trim() || '#6366f1'
    const brandDark = css.getPropertyValue('--ds-secondary').trim() || brandLight

    w.Cal('init', namespace, { origin: 'https://app.cal.com' })
    w.Cal.ns?.[namespace]?.('inline', {
      elementOrSelector: `#${elementId}`,
      config: { layout: 'month_view', useSlotsViewOnSmallScreen: 'true' },
      calLink,
    })
    w.Cal.ns?.[namespace]?.('ui', {
      cssVarsPerTheme: {
        light: { 'cal-brand': brandLight },
        dark: { 'cal-brand': brandDark },
      },
      hideEventTypeDetails: false,
      layout: 'month_view',
    })
  }, [calLink, namespace, elementId])

  return <div id={elementId} style={{ width: '100%', height: minHeight, overflow: 'scroll' }} />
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
                    Avant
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
                    Après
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
    const faqItems = section.content.items.map((item, index) => ({
      id: `${section.id}-${index + 1}`,
      question: item.q,
      answer: item.a,
    }))

    const isTicketViolet = product.slug === 'ticket-violet'

    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id} className="py-14 md:py-20">
          {isTicketViolet ? (
            <FaqAccordionIsland
              title={section.content.title}
              items={faqItems}
              withJsonLd
            />
          ) : (
            <>
              <SectionHeading title={section.content.title} />
              <div className="mt-8 space-y-2">
                {section.content.items.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-2xl border px-6 py-4"
                    style={{
                      borderColor: 'var(--shop-border-subtle)',
                      backgroundColor: 'var(--shop-surface-1)',
                    }}
                  >
                    <summary
                      className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold"
                      style={{ color: 'var(--shop-text-primary)' }}
                    >
                      {item.q}
                    </summary>
                    <p
                      className="mt-4 text-sm leading-relaxed"
                      style={{ color: 'var(--shop-text-muted)' }}
                    >
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </>
          )}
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
                border: '1px solid var(--shop-border-subtle)',
                boxShadow: 'var(--shop-shadow-card)',
              }}
            >
              {hasCalLink ? (
                <CalInlineEmbed
                  calLink={section.content.calLink!}
                  namespace={section.content.calNamespace}
                  minHeight={section.content.embedMinHeight}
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
