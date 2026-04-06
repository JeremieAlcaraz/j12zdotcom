import { useEffect, useState } from 'react'
import type { ShopProduct } from '@features/shop/model/types'
import { AuthGateProvider } from '@features/auth'
import { ProductHeroSection } from '@features/shop/ui/sections/ProductHeroSection'
import { ProductConceptSection } from '@features/shop/ui/sections/ProductConceptSection'
import { ProductTechSpecsSection, type TechCard } from '@features/shop/ui/sections/ProductTechSpecsSection'
import { ShieldCheck } from 'lucide-react'

export type ProductDetailPageProps = {
  product: ShopProduct
  onBack: () => void
  setCatMessage: (msg: string | null, durationMs?: number) => void
}

export const ProductDetailPage = ({ product, onBack, setCatMessage }: ProductDetailPageProps) => {
  const [entered, setEntered] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleBuy = async () => {
    if (isLoading) return

    if (product.type === 'service' && product.ctaUrl) {
      window.location.href = product.ctaUrl
      return
    }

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

  const revealStyle = (delayMs: number, fromTransform: string, durationMs = 420) => {
    return {
      opacity: entered ? 1 : 0,
      transform: entered ? 'translate3d(0,0,0) scale(1)' : fromTransform,
      transition: `opacity ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms, transform ${durationMs}ms cubic-bezier(0.22,1,0.36,1) ${delayMs}ms`,
    }
  }

  const detailVideoUrl =
    product.slug === 'botanical-ink-study'
      ? 'https://samplelib.com/lib/preview/mp4/sample-10s.mp4'
      : 'https://samplelib.com/lib/preview/mp4/sample-5s.mp4'
  const detailVideoPoster =
    product.slug === 'botanical-ink-study'
      ? 'https://picsum.photos/seed/botanical-ink-video/1600/900'
      : 'https://picsum.photos/seed/shop-detail-video/1600/900'

  const techCards: TechCard[] = [
    {
      icon: 'layers',
      title: 'Materiaux',
      tag: 'Choix durable',
      content: (
        <ul className="space-y-3.5">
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
      ),
    },
    {
      icon: 'heart',
      title: 'Impact doux',
      tag: 'Clarte mentale',
      content: (
        <>
          <p className="mb-5 leading-relaxed">
            Pense pour apporter clarte mentale et harmonie visuelle dans ton espace de travail.
          </p>
          <ul className="space-y-2.5">
            {product.benefits.slice(0, 3).map((benefit, index) => (
              <li key={`${benefit}-${index}`} className="flex items-start gap-2.5 text-sm md:text-base">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-green-500" />
                {benefit}
              </li>
            ))}
          </ul>
        </>
      ),
    },
    {
      icon: 'zap',
      title: 'Production',
      tag: 'Atelier Kyoto',
      content: (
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
      ),
    },
  ]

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

        <ProductHeroSection
          product={product}
          entered={entered}
          revealStyle={revealStyle}
          onBuy={handleBuy}
          isLoading={isLoading}
          onBack={onBack}
          setCatMessage={(msg) => setCatMessage(msg)}
        />

        <ProductConceptSection
          revealStyle={revealStyle}
          videoUrl={detailVideoUrl}
          videoPoster={detailVideoPoster}
        />

        <ProductTechSpecsSection
          revealStyle={revealStyle}
          cards={techCards}
        />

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
