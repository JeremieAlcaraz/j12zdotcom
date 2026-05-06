import { useEffect, useId, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import type { PanInfo } from 'motion/react'
import { ArrowRight, CircleHelp, Coins, Plus, X } from 'lucide-react'
import type { ShopProduct } from '@features/shop/model/types'
import { getProductPageConfig, type ProductPageCta, type ProductPageSection } from '@features/shop/content/productPageConfig'
import { AuthGateProvider } from '@features/auth'

type TicketSalesPageRendererProps = {
  product: ShopProduct
  onBack: () => void
}

const resolveCtaHref = (cta: ProductPageCta): string => {
  if (cta.action === 'anchor') return cta.target ? `#${cta.target}` : '#'
  if (cta.action === 'url') return cta.href ?? '#'
  return '#'
}

const TicketCtaButton = ({ cta, product, tone = 'primary' }: { cta: ProductPageCta; product: ShopProduct; tone?: 'primary' | 'secondary' | 'text' }) => {
  const href = resolveCtaHref(cta)
  const [isLoading, setIsLoading] = useState(false)
  const [isRedeeming, setIsRedeeming] = useState(false)
  const [isRedeemConfirmOpen, setIsRedeemConfirmOpen] = useState(false)
  const [isBrowser, setIsBrowser] = useState(false)
  const [coinBalance, setCoinBalance] = useState<number | null>(null)
  const [walletStatus, setWalletStatus] = useState<'idle' | 'loading' | 'ready' | 'unauth' | 'error'>('idle')

  useEffect(() => setIsBrowser(typeof window !== 'undefined'), [])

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
      } catch {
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
      if (!res.ok || !data?.url) throw new Error(data?.error ?? 'Checkout indisponible')
      window.location.href = data.url
    } catch (error: any) {
      setIsLoading(false)
      window.alert(error?.message ?? 'Impossible d’ouvrir le checkout.')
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
      window.alert(error?.message ?? 'Impossible d’échanger tes Love Coins pour le moment.')
    } finally {
      setIsRedeeming(false)
    }
  }

  if (cta.action === 'checkout') {
    if (tone === 'text') {
      return (
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={() => void runCheckout()} className="text-xs font-bold uppercase underline tracking-widest cursor-pointer disabled:opacity-60" style={{ color: 'var(--ds-primary)' }} disabled={isLoading}>
          {isLoading ? 'Ouverture…' : cta.label}
        </motion.button>
      )
    }

    return (
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full rounded-2xl py-4 font-bold transition-transform flex justify-center items-center gap-2 group disabled:opacity-70"
        style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)', boxShadow: '0 10px 30px -10px color-mix(in srgb, var(--ds-text) 20%, transparent)' }}
        onClick={() => void runCheckout()}
        disabled={isLoading}
      >
        {isLoading ? 'Ouverture…' : cta.label}
        <ArrowRight className="h-4 w-4" />
      </motion.button>
    )
  }

  if (cta.action === 'redeemCoins') {
    const disabled = walletStatus !== 'ready' || !canRedeem || isRedeeming
    const helperTitle = cta.helper ?? '100 Love Coins requis.'

    return (
      <>
        <motion.button className="w-full border-2 rounded-2xl py-4 font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed" style={{ borderColor: 'var(--ds-secondary)', color: 'var(--ds-text)' }} onClick={() => !disabled && setIsRedeemConfirmOpen(true)} disabled={disabled} title={helperTitle}>
          <Coins className="h-4 w-4" />
          {isRedeeming ? 'Échange…' : cta.label}
          <CircleHelp className="h-4 w-4 opacity-60" />
        </motion.button>

        {isBrowser &&
          isRedeemConfirmOpen &&
          createPortal(
            <div className="fixed inset-0 z-[1000]">
              <button type="button" className="absolute inset-0" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-text) 20%, transparent)' }} aria-label="Fermer" onClick={() => setIsRedeemConfirmOpen(false)} />
              <div className="fixed left-1/2 top-1/2 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-[1.5rem] border p-5 shadow-2xl" style={{ backgroundColor: 'var(--ds-bg)', borderColor: 'var(--ds-border)' }}>
                <h3 className="text-base font-bold" style={{ color: 'var(--ds-text)' }}>Confirmer l’échange ?</h3>
                <p className="mt-2 text-sm" style={{ color: 'color-mix(in srgb, var(--ds-text) 70%, transparent)' }}>
                  Tu vas échanger <strong>100 Love Coins</strong> contre <strong>1 Ticket Violet</strong>.
                </p>
                <div className="mt-5 flex justify-end gap-2">
                  <button type="button" className="rounded-xl border px-4 py-2 text-sm font-semibold" style={{ borderColor: 'var(--ds-border)', color: 'var(--ds-text)' }} onClick={() => setIsRedeemConfirmOpen(false)} disabled={isRedeeming}>Non</button>
                  <button type="button" className="rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-60" style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }} onClick={() => void runRedeemCoins()} disabled={isRedeeming}>{isRedeeming ? 'Échange...' : 'Oui'}</button>
                </div>
              </div>
            </div>,
            document.body
          )}
      </>
    )
  }

  return <a href={href}>{cta.label}</a>
}

const TicketBackButton = ({ onBack }: { onBack: () => void }) => (
  <div className="pointer-events-none fixed inset-x-0 top-[6.5rem] z-[60]">
    <div className="mx-auto flex max-w-[1200px] justify-end px-8">
      <button
        type="button"
        onClick={onBack}
        aria-label="Fermer la fiche"
        className="group pointer-events-auto rounded-full border p-3 backdrop-blur-md transition-shadow duration-500 hover:shadow-md"
        style={{
          borderColor: 'var(--shop-border-subtle)',
          backgroundColor: 'color-mix(in srgb, var(--shop-surface-1) 80%, transparent)',
          boxShadow: 'var(--shop-shadow-card)',
        }}
      >
        <X className="h-5 w-5 transition-transform duration-500 group-hover:rotate-90" style={{ color: 'var(--shop-text-muted)' }} />
      </button>
    </div>
  </div>
)

const TicketHeroSection = ({ section, product }: { section: Extract<ProductPageSection, { type: 'hero' }>; product: ShopProduct }) => {
  const { eyebrow, title, subtitle, microCopy, ctaPrimary, ctaSecondary } = section.content

  return (
    <section className="relative flex flex-col justify-center">
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[600px] h-[600px] rounded-full blur-[100px] -z-10 pointer-events-none" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, transparent)' }} />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full blur-[80px] -z-10 pointer-events-none" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-secondary) 10%, transparent)' }} />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }}>
        <span className="text-xs font-bold tracking-[0.2em] uppercase mb-4 block" style={{ color: 'var(--ds-primary)' }}>{eyebrow}</span>

        <h1 className="text-5xl md:text-6xl font-bold leading-[1.1] mb-6 tracking-tight" style={{ color: 'var(--ds-text)' }}>{title}</h1>

        <p className="text-lg max-w-lg mb-8 font-medium leading-relaxed" style={{ color: 'color-mix(in srgb, var(--ds-text) 70%, transparent)' }}>{subtitle}</p>

        <div className="flex flex-col gap-4 max-w-md">
          {ctaPrimary && <TicketCtaButton cta={ctaPrimary} product={product} tone="primary" />}
          {ctaSecondary && (
            <div className="relative">
              <TicketCtaButton cta={ctaSecondary} product={product} tone="secondary" />
              <p className="text-[10px] text-center mt-2 opacity-50 italic px-4" style={{ color: 'color-mix(in srgb, var(--ds-text) 70%, transparent)' }}>{ctaSecondary.helper}</p>
            </div>
          )}
        </div>

        <p className="mt-8 text-[10px] uppercase tracking-widest opacity-40" style={{ color: 'var(--ds-text)' }}>{microCopy}</p>
      </motion.div>
    </section>
  )
}

const TicketCardStack = ({ sections }: { sections: Extract<ProductPageSection, { type: 'bulletList' }>[] }) => {
  const [cards, setCards] = useState(sections.map((section, i) => ({ section, originalIndex: i })))
  const dragId = useId()

  const handleDragEnd = (_e: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const swipeThreshold = 50
    if (Math.abs(info.offset.x) > swipeThreshold || Math.abs(info.offset.y) > swipeThreshold) {
      setCards((prev) => {
        const next = [...prev]
        const top = next.shift()
        if (top) next.push(top)
        return next
      })
    }
  }

  return (
    <div aria-describedby={dragId} className="relative w-full h-[450px] md:h-[400px] flex justify-center">
      <p id={dragId} className="sr-only">Swiper la carte du dessus pour voir plus</p>
      <img
        src="/todoux-with-paid-ticket-eyes-stars-no-bg.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-4.85rem] left-[calc(50%-324px)] z-30 w-[14.3rem] max-w-[57vw] origin-bottom-left select-none drop-shadow-[0_24px_40px_color-mix(in_srgb,var(--ds-text)_12%,transparent)] md:bottom-[-6.2rem] md:left-[calc(50%-408px)] md:w-[18.2rem] xl:bottom-[-6.7rem] xl:left-[calc(50%-448px)] xl:w-[20.8rem]"
        loading="lazy"
      />
      {cards.map(({ section, originalIndex }, index) => {
        const isTop = index === 0
        const yOffset = index * 20
        const scale = 1 - index * 0.05
        const rotate = index === 0 ? 0 : index % 2 === 0 ? 4 : -4

        return (
          <motion.div
            key={section.id}
            className="absolute top-0 w-full max-w-[450px]"
            style={{ zIndex: cards.length - index, transformOrigin: 'bottom center', cursor: isTop ? 'grab' : 'default' }}
            animate={{ x: 0, y: yOffset, scale, rotate, opacity: 1 - index * 0.15 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            drag={isTop ? 'x' : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.8}
            onDragEnd={isTop ? handleDragEnd : undefined}
            whileDrag={{ cursor: 'grabbing' }}
          >
            <TicketBulletListCard section={section} index={originalIndex} isTop={isTop} />
          </motion.div>
        )
      })}
    </div>
  )
}

const TicketBulletListCard = ({ section, index, isTop }: { section: Extract<ProductPageSection, { type: 'bulletList' }>; index: number; isTop: boolean }) => {
  const dotColor = index === 0 ? 'var(--ds-secondary)' : index === 1 ? 'var(--ds-primary)' : 'color-mix(in srgb, var(--ds-text) 40%, transparent)'
  const isAccent = index === 1

  return (
    <div className="rounded-3xl border flex flex-col h-[400px] md:h-[360px] p-8 md:p-10 select-none" style={{ boxShadow: '0 10px 30px -10px color-mix(in srgb, var(--ds-text) 15%, transparent)', backgroundColor: isAccent ? 'var(--ds-accent)' : 'var(--ds-bg)', borderColor: isAccent ? 'transparent' : 'color-mix(in srgb, var(--ds-text) 8%, transparent)' }}>
      <h3 className="text-sm font-bold uppercase tracking-wider mb-6 flex items-center gap-3" style={{ color: 'var(--ds-text)' }}>
        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: dotColor }} />
        {section.content.title}
      </h3>
      <ul className="space-y-4 overflow-y-auto">
        {section.content.items.map((item) => (
          <li key={item} className="text-xs md:text-sm flex gap-3 font-medium opacity-90 leading-relaxed" style={{ color: 'var(--ds-text)' }}>
            <span className="opacity-50 shrink-0">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-6 text-[10px] uppercase font-bold tracking-widest text-center flex items-center justify-center gap-2 transition-opacity duration-300" style={{ color: 'var(--ds-text)', opacity: isTop ? 0.3 : 0 }}>
        <span>Swiper pour voir plus</span>
        <ArrowRight className="h-3 w-3" />
      </div>
    </div>
  )
}

const TicketFaqSection = ({ section }: { section: Extract<ProductPageSection, { type: 'faq' }> }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="flex flex-col justify-center">
      <h4 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-50" style={{ color: 'var(--ds-text)' }}>{section.content.title}</h4>
      <div className="flex flex-col gap-3">
        {section.content.items.map((item, i) => {
          const isOpen = openIndex === i
          return (
            <div key={`${section.id}-${i}`} className="rounded-2xl border transition-colors duration-300 overflow-hidden" style={{ backgroundColor: isOpen ? 'var(--ds-bg)' : 'color-mix(in srgb, var(--ds-bg) 60%, transparent)', borderColor: isOpen ? 'color-mix(in srgb, var(--ds-primary) 20%, transparent)' : 'color-mix(in srgb, var(--ds-text) 8%, transparent)', boxShadow: isOpen ? '0 10px 30px -10px color-mix(in srgb, var(--ds-text) 15%, transparent)' : 'none' }}>
              <button onClick={() => setOpenIndex(isOpen ? null : i)} className="w-full text-left px-6 py-5 flex items-center justify-between gap-4">
                <span className="font-bold text-sm md:text-base" style={{ color: 'var(--ds-text)' }}>{item.q}</span>
                <motion.div animate={{ rotate: isOpen ? 45 : 0 }} className="flex-shrink-0 flex items-center justify-center h-8 w-8 rounded-full transition-colors" style={{ backgroundColor: isOpen ? 'var(--ds-primary)' : 'var(--ds-bg-muted)', color: isOpen ? 'var(--ds-primary-content)' : 'color-mix(in srgb, var(--ds-text) 50%, transparent)' }}>
                  <Plus size={16} />
                </motion.div>
              </button>
              {isOpen && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeInOut' }}>
                  <div className="px-6 pb-6 text-sm md:text-base leading-relaxed" style={{ color: 'color-mix(in srgb, var(--ds-text) 70%, transparent)' }}>{item.a}</div>
                </motion.div>
              )}
            </div>
          )
        })}
      </div>
    </motion.section>
  )
}

type TicketFinalCtaSection = Extract<ProductPageSection, { type: 'booking' | 'finalCta' }>

const TicketFinalCtaSectionView = ({ section, product }: { section: TicketFinalCtaSection; product: ShopProduct }) => {
  return (
    <motion.section initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="rounded-3xl border flex flex-col justify-center items-center text-center relative overflow-hidden p-10 md:p-12" style={{ backgroundColor: 'var(--ds-bg)', borderColor: 'color-mix(in srgb, var(--ds-text) 8%, transparent)', boxShadow: '0 10px 30px -10px color-mix(in srgb, var(--ds-text) 15%, transparent)' }}>
      <div className="absolute top-0 right-0 w-32 h-32 rounded-bl-full opacity-50 pointer-events-none" style={{ backgroundColor: 'var(--ds-accent)' }} />
      <div className="relative z-10 flex flex-col items-center">
        <p className="text-base font-bold mb-3" style={{ color: 'var(--ds-text)' }}>{section.content.title}</p>
        <p className="text-xs opacity-60 mb-6 max-w-[200px]" style={{ color: 'var(--ds-text)' }}>{section.content.description}</p>
        <TicketCtaButton cta={section.content.ctaPrimary} product={product} tone="text" />
      </div>
    </motion.section>
  )
}

export const isTicketSalesProduct = (product: ShopProduct): boolean => product.offerType === 'ticket'

export const TicketSalesPageRenderer = ({ product, onBack }: TicketSalesPageRendererProps) => {
  const config = getProductPageConfig(product)
  if (!config) return null

  const heroSections = config.sections.filter((s): s is Extract<ProductPageSection, { type: 'hero' }> => s.enabled !== false && s.type === 'hero')
  const bulletSections = config.sections.filter((s): s is Extract<ProductPageSection, { type: 'bulletList' }> => s.enabled !== false && s.type === 'bulletList')
  const faqSections = config.sections.filter((s): s is Extract<ProductPageSection, { type: 'faq' }> => s.enabled !== false && s.type === 'faq')
  const finalCtaSections = config.sections.filter((s): s is TicketFinalCtaSection => s.enabled !== false && s.type === 'finalCta')

  return (
    <AuthGateProvider>
      <section className="relative" style={{ backgroundColor: 'var(--ds-bg)', color: 'var(--ds-text)' }}>
        <TicketBackButton onBack={onBack} />
        <main className="relative z-10 max-w-[1200px] mx-auto px-8 pt-10 pb-24 flex flex-col min-h-screen">
          <div className="relative grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-16 flex-grow">
            <div className="xl:col-span-7 flex flex-col justify-center">
              {heroSections.map((section) => (
                <TicketHeroSection key={section.id} section={section} product={product} />
              ))}
            </div>

            <div className="xl:col-span-5 pt-12 xl:pt-0 relative z-10 flex flex-col justify-center">
              {bulletSections.length > 0 ? <TicketCardStack sections={bulletSections} /> : null}
            </div>
          </div>

          <div className="mt-16 xl:mt-24 border-t pt-10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-start" style={{ borderColor: 'color-mix(in srgb, var(--ds-text) 5%, transparent)' }}>
            <div className="xl:col-span-8">
              {faqSections.map((section) => (
                <TicketFaqSection key={section.id} section={section} />
              ))}
            </div>
            <div className="xl:col-span-4">
              {finalCtaSections.map((section) => (
                <TicketFinalCtaSectionView key={section.id} section={section} product={product} />
              ))}
            </div>
          </div>
        </main>
      </section>
    </AuthGateProvider>
  )
}
