/**
 * Mapper Astro collection entry → ShopProduct
 *
 * Source de vérité : les frontmatters des fichiers src/content/shop/*.md
 * Remplace la lecture SurrealDB pour la page shop (listing + detail).
 */

import type { CollectionEntry } from 'astro:content'
import type { ShopProduct } from './types'

const DEFAULT_BENEFITS = [
  'Eleve instantanement ton environnement avec douceur',
  'Concu avec une attention artisanale aux details',
  'Materiaux durables et respectueux de ton rythme',
  'Pense pour un impact positif qui dure',
] as const

const PRODUCT_SUBTITLE_BY_TYPE: Record<string, string> = {
  'templates-notion': 'Template premium tout doux',
  musiques: 'Ambiance sonore immersive',
  prompts: 'Pack de prompts choisis avec soin',
  divers: 'Boite a outils digitale',
}

const SERVICE_SUBTITLE_BY_TYPE: Record<string, string> = {
  formation: 'Formation pratique et bienveillante',
  coaching: 'Accompagnement 1:1 en douceur',
  ateliers: 'Atelier pratique',
}

const BENEFITS_BY_CATEGORY: Record<string, readonly string[]> = {
  notion: [
    'Une structure claire pour ton quotidien',
    'Des vues actionnables sans surcharge mentale',
    'Des decisions plus simples avec des infos lisibles',
  ],
  automatisation: [
    'Moins de taches repetitives, plus de temps de focus',
    'Des routines fiables qui reduisent les frictions',
    'Une base qui grandit avec ton workflow',
  ],
  ai: [
    'Une ideation plus rapide avec de meilleurs prompts',
    'Des resultats plus nets avec moins d essais',
    'Une IA utilisee avec confiance au quotidien',
  ],
  sante: [
    'Des signaux sante plus faciles a suivre',
    'Des habitudes plus fluides et moins chargees',
    'Un rythme plus calme pour rester constant',
  ],
  'prendre-soin': [
    'Soutient un rythme plus calme et durable',
    'Reduit la fatigue numerique et le bruit',
    'Construit des routines plus legeres',
  ],
}

const pickStockCover = (seed: string): string =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/500`

const buildBenefits = (categories: string[]): string[] => {
  const uniqueBenefits: string[] = []
  for (const cat of categories) {
    for (const b of BENEFITS_BY_CATEGORY[cat] ?? []) {
      if (!uniqueBenefits.includes(b)) uniqueBenefits.push(b)
      if (uniqueBenefits.length >= 4) return uniqueBenefits
    }
  }
  for (const fallback of DEFAULT_BENEFITS) {
    if (!uniqueBenefits.includes(fallback)) uniqueBenefits.push(fallback)
    if (uniqueBenefits.length >= 4) break
  }
  return uniqueBenefits
}

const getSubtitle = (d: CollectionEntry<'offers'>['data']): string => {
  const type = d.type ?? d.offerKind
  const productType = d.productType ?? d.offerType
  const serviceType = d.serviceType ?? d.offerType
  if (type === 'product' && productType) return PRODUCT_SUBTITLE_BY_TYPE[productType] ?? 'Produit choisi avec soin'
  if (type === 'service' && serviceType) return SERVICE_SUBTITLE_BY_TYPE[serviceType] ?? 'Service choisi avec soin'
  return type === 'service' ? 'Service choisi avec soin' : 'Produit choisi avec soin'
}

const formatPrice = (price: number, currency: string, priceType?: 'from' | null): string => {
  if (price === 0) return 'Gratuit'
  if (priceType === 'from') return `A partir de ${price} ${currency}`
  return `${price} ${currency}`
}

export function mapAstroOfferToShopProduct(entry: CollectionEntry<'offers'>): ShopProduct {
  const d = entry.data
  const categories = Array.isArray(d.categories) ? d.categories.map(String) : d.categories ? [String(d.categories)] : []

  return {
    id: entry.id,
    slug: entry.id,
    type: (d.type ?? d.offerKind ?? 'product') as 'product' | 'service',
    title: d.title,
    subtitle: getSubtitle(d),
    description: d.summary ?? d.description ?? '',
    price: formatPrice(d.price ?? 0, d.currency ?? '€', d.priceType as 'from' | null),
    priceValue: d.price ?? 0,
    currency: d.currency ?? '€',
    categories,
    cover: d.cover || pickStockCover(entry.id),
    gallery: d.gallery ?? [],
    ctaLabel: d.ctaLabel,
    ctaUrl: d.ctaUrl,
    isNew: d.isNew ?? false,
    benefits: buildBenefits(categories),
  }
}

export function mapAstroOffersToShopProducts(entries: CollectionEntry<'offers'>[]): ShopProduct[] {
  return entries
    .filter(e => !e.id.startsWith('-'))
    .map(mapAstroOfferToShopProduct)
}
