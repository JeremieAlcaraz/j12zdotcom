import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { ShopProduct } from '@features/shop/model/types'
import { getProductPageConfig, type ProductPageCta, type ProductPageSection } from '@features/shop/content/productPageConfig'
import { InteractiveCardFrameReact } from '@jeremie/ui/molecules/InteractiveCardFrameReact'
import { AuthGateProvider } from '@features/auth'
import { X, CheckCircle2, ArrowRight, ChevronDown } from 'lucide-react'

type DeclarativeProductDetailPageProps = {
  product: ShopProduct
  onBack: () => void
}

const resolveCtaHref = (cta: ProductPageCta, product: ShopProduct): string => {
  if (cta.action === 'anchor') return cta.target ? `#${cta.target}` : '#'
  if (cta.action === 'url') return cta.href ?? '#'
  return product.ctaUrl ?? '#booking'
}

const CtaButton = ({ cta, product, variant = 'primary' }: { cta: ProductPageCta; product: ShopProduct; variant?: 'primary' | 'secondary' | 'inline' }) => {
  const href = resolveCtaHref(cta, product)
  if (variant === 'secondary') {
    return (
      <a
        href={href}
        className="rounded-2xl border px-5 py-3 text-sm font-semibold tracking-wide transition-all duration-300"
        style={{
          borderColor: 'var(--shop-border-subtle)',
          color: 'var(--shop-text-primary)',
          backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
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
        className="mt-6 inline-flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold tracking-wide text-white transition-all duration-300"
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
      className="rounded-2xl px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition-all duration-300"
      style={{
        backgroundColor: 'var(--ds-primary)',
        color: 'var(--ds-primary-content)',
        boxShadow: '0 18px 32px -20px color-mix(in srgb, var(--ds-primary) 75%, black)',
      }}
    >
      {cta.label}
    </a>
  )
}

const SectionWrapper = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <section className={`rounded-[2rem] border p-8 ${className}`} style={{ borderColor: 'var(--shop-border-subtle)', backgroundColor: 'var(--shop-surface-1)' }}>
    {children}
  </section>
)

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

const renderSection = (section: ProductPageSection, product: ShopProduct, index: number) => {
  if (section.enabled === false) return null
  const delay = index * 80

  if (section.type === 'hero') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section id={section.id}>
          {/* Back button */}
          <div className="flex items-center gap-4 mb-8">
            <a
              href="/shop"
              className="rounded-full border p-3 backdrop-blur-md transition-shadow duration-500"
              style={{
                borderColor: 'var(--shop-border-subtle)',
                backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
                color: 'var(--shop-text-muted)',
              }}
            >
              <X className="h-5 w-5" />
            </a>
            <span className="text-sm font-medium" style={{ color: 'var(--shop-text-muted)' }}>Retour</span>
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
            <div className="md:max-w-[60%]">
              {section.content.eyebrow && (
                <p className="mb-3 text-xs font-bold tracking-[0.2em] uppercase" style={{ color: 'var(--shop-accent-main)' }}>
                  {section.content.eyebrow}
                </p>
              )}
              <h1 className="text-3xl font-bold leading-tight md:text-4xl lg:text-5xl" style={{ color: 'var(--shop-text-primary)' }}>
                {section.content.title}
              </h1>
              <p className="mt-4 text-lg leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
                {section.content.subtitle}
              </p>
              {section.content.microCopy && (
                <p className="mt-2 text-sm" style={{ color: 'var(--shop-text-subtle)' }}>
                  {section.content.microCopy}
                </p>
              )}

              <div className="mt-8 flex flex-wrap gap-3">
                {section.content.ctaPrimary && (
                  <CtaButton cta={section.content.ctaPrimary} product={product} variant="primary" />
                )}
                {section.content.ctaSecondary && (
                  <CtaButton cta={section.content.ctaSecondary} product={product} variant="secondary" />
                )}
              </div>
            </div>

            <div className="flex-shrink-0 rounded-2xl border p-6 text-center" style={{ borderColor: 'var(--shop-border-subtle)', backgroundColor: 'var(--shop-surface-2)' }}>
              <div className="text-3xl font-medium" style={{ color: 'var(--shop-text-primary)' }}>{product.price}</div>
              <div className="mt-1 text-xs tracking-widest uppercase" style={{ color: 'var(--shop-text-subtle)' }}>
                {product.type === 'service' ? 'Service' : 'Produit'}
              </div>
            </div>
          </div>
        </section>
      </RevealWrapper>
    )
  }

  if (section.type === 'bulletList') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <InteractiveCardFrameReact
          reveal={false}
          interactionPreset="soft"
          dataHoverable
          className="shop-feature-card"
        >
          <SectionWrapper>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
              {section.content.title}
            </h2>
            <ul className="mt-5 space-y-3">
              {section.content.items.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base" style={{ color: 'var(--shop-text-muted)' }}>
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--shop-accent-main)' }} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </SectionWrapper>
        </InteractiveCardFrameReact>
      </RevealWrapper>
    )
  }

  if (section.type === 'beforeAfter') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <InteractiveCardFrameReact
          reveal={false}
          interactionPreset="soft"
          dataHoverable
          className="shop-feature-card"
        >
          <SectionWrapper>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
              {section.content.title}
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {section.content.items.map((item) => (
                <div key={`${item.before}-${item.after}`} className="rounded-2xl border p-5" style={{ borderColor: 'var(--shop-border-subtle)', backgroundColor: 'var(--shop-surface-2)' }}>
                  <div className="text-sm font-medium line-through" style={{ color: 'var(--shop-text-subtle)' }}>{item.before}</div>
                  <div className="mt-2 flex items-center gap-2">
                    <ArrowRight className="h-4 w-4" style={{ color: 'var(--shop-accent-main)' }} />
                    <span className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>{item.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </SectionWrapper>
        </InteractiveCardFrameReact>
      </RevealWrapper>
    )
  }

  if (section.type === 'modules') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <InteractiveCardFrameReact
          reveal={false}
          interactionPreset="soft"
          dataHoverable
          className="shop-feature-card"
        >
          <SectionWrapper>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
              {section.content.title}
            </h2>
            <div className="mt-5 space-y-4">
              {section.content.items.map((item, i) => (
                <div key={item.title} className="rounded-2xl border p-5" style={{ borderColor: 'var(--shop-border-subtle)', backgroundColor: 'var(--shop-surface-2)' }}>
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--shop-accent-main) 18%, transparent)',
                        color: 'var(--shop-accent-main)',
                      }}
                    >
                      {i + 1}
                    </span>
                    <h3 className="font-semibold" style={{ color: 'var(--shop-text-primary)' }}>{item.title}</h3>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>{item.description}</p>
                </div>
              ))}
            </div>
            {section.content.ctaInline && (
              <CtaButton cta={section.content.ctaInline} product={product} variant="inline" />
            )}
          </SectionWrapper>
        </InteractiveCardFrameReact>
      </RevealWrapper>
    )
  }

  if (section.type === 'faq') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <InteractiveCardFrameReact
          reveal={false}
          interactionPreset="soft"
          dataHoverable
          className="shop-feature-card"
        >
          <SectionWrapper>
            <h2 className="text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
              {section.content.title}
            </h2>
            <div className="mt-5 space-y-3">
              {section.content.items.map((item) => (
                <details
                  key={item.q}
                  className="group rounded-2xl border p-5"
                  style={{ borderColor: 'var(--shop-border-subtle)', backgroundColor: 'var(--shop-surface-2)' }}
                >
                  <summary className="flex cursor-pointer items-center justify-between font-medium" style={{ color: 'var(--shop-text-primary)' }}>
                    {item.q}
                    <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open:rotate-180" style={{ color: 'var(--shop-text-subtle)' }} />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>{item.a}</p>
                </details>
              ))}
            </div>
          </SectionWrapper>
        </InteractiveCardFrameReact>
      </RevealWrapper>
    )
  }

  if (section.type === 'booking' || section.type === 'finalCta') {
    return (
      <RevealWrapper key={section.id} delay={delay}>
        <section
          id={section.id === 'booking_block' ? 'booking' : section.id}
          className="rounded-[2rem] border p-8"
          style={{
            borderColor: 'color-mix(in srgb, var(--shop-accent-main) 30%, var(--shop-border-subtle))',
            backgroundColor: 'color-mix(in srgb, var(--shop-accent-soft) 40%, var(--shop-surface-1))',
            boxShadow: 'var(--shop-shadow-elevated)',
          }}
        >
          <h2 className="text-xl font-semibold" style={{ color: 'var(--shop-text-primary)' }}>
            {section.content.title}
          </h2>
          <p className="mt-3 text-base leading-relaxed" style={{ color: 'var(--shop-text-muted)' }}>
            {section.content.description}
          </p>
          <div className="mt-6">
            <CtaButton cta={section.content.ctaPrimary} product={product} variant="primary" />
          </div>
        </section>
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
        <div className="pointer-events-none fixed inset-0">
          <div
            className="absolute top-0 left-1/2 h-full w-[1px] -translate-x-1/2"
            style={{ backgroundColor: 'color-mix(in srgb, var(--shop-border-subtle) 65%, transparent)' }}
          />
        </div>

        <div className="relative mx-auto max-w-4xl px-6 py-12 md:px-8 md:py-20">
          <div className="space-y-6">
            {config.sections.map((section, i) => renderSection(section, product, i))}
          </div>
        </div>
      </div>
    </AuthGateProvider>
  )
}
