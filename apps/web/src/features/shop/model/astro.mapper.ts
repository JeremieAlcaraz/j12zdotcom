/**
 * Mapper Astro collection entry → ShopProduct
 *
 * Source de vérité : les frontmatters des fichiers src/content/shop/*.md
 * Remplace la lecture SurrealDB pour la page shop (listing + detail).
 */

import type { CollectionEntry } from 'astro:content'
import { formatOfferPrice } from './price'
import type { ShopProduct } from './types'

const DEFAULT_BENEFITS = [
  'Élève instantanément ton environnement avec douceur',
  'Conçu avec une attention artisanale aux détails',
  'Matériaux durables et respectueux de ton rythme',
  'Pensé pour un impact positif qui dure',
] as const

const PRODUCT_SUBTITLE_BY_TYPE: Record<string, string> = {
  'templates-notion': 'Template premium tout doux',
  musiques: 'Ambiance sonore immersive',
  prompts: 'Pack de prompts choisis avec soin',
  divers: 'Boîte à outils digitale',
  ticket: 'Ta place pour un événement en ligne',
}

const SERVICE_SUBTITLE_BY_TYPE: Record<string, string> = {
  formation: 'Formation pratique et bienveillante',
  coaching: 'Accompagnement 1:1 en douceur',
  ateliers: 'Atelier pratique',
  integration: 'Ton espace Notion installé et relié à tes outils',
}

const BENEFITS_BY_CATEGORY: Record<string, readonly string[]> = {
  notion: [
    'Une structure claire pour ton quotidien',
    'Des vues actionnables sans surcharge mentale',
    'Des décisions plus simples avec des infos lisibles',
  ],
  automatisation: [
    'Moins de tâches répétitives, plus de temps de focus',
    'Des routines fiables qui réduisent les frictions',
    'Une base qui grandit avec ton workflow',
  ],
  ai: [
    'Une idéation plus rapide avec de meilleurs prompts',
    'Des résultats plus nets avec moins d’essais',
    'Une IA utilisée avec confiance au quotidien',
  ],
  sante: [
    'Des signaux santé plus faciles à suivre',
    'Des habitudes plus fluides et moins chargées',
    'Un rythme plus calme pour rester constant',
  ],
  'prendre-soin': [
    'Soutient un rythme plus calme et durable',
    'Réduit la fatigue numérique et le bruit',
    'Construit des routines plus légères',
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
  if (d.type === 'product' && d.offerType) return PRODUCT_SUBTITLE_BY_TYPE[d.offerType] ?? 'Produit choisi avec soin'
  if (d.type === 'service' && d.offerType) return SERVICE_SUBTITLE_BY_TYPE[d.offerType] ?? 'Service choisi avec soin'
  return d.type === 'service' ? 'Service choisi avec soin' : 'Produit choisi avec soin'
}

export function mapAstroOfferToShopProduct(entry: CollectionEntry<'offers'>): ShopProduct {
  const d = entry.data
  const categories = [...d.themes]

  return {
    id: entry.id,
    slug: entry.id,
    type: d.type,
    offerType: d.offerType,
    title: d.title,
    metaTitle: d.meta_title,
    metaDescription: d.meta_description,
    seoImage: d.seoImage,
    subtitle: d.subtitle ?? getSubtitle(d),
    description: d.excerpt ?? d.description ?? '',
    price: formatOfferPrice(d.price ?? 0, d.currency ?? '€', d.priceType),
    priceValue: d.price ?? 0,
    priceType: d.priceType,
    currency: d.currency ?? '€',
    categories,
    cover: d.cover || pickStockCover(entry.id),
    gallery: d.gallery ?? [],
    ctaLabel: d.ctaLabel,
    ctaUrl: d.ctaUrl,
    isNew: d.isNew ?? false,
    featured: d.featured ?? false,
    benefits: buildBenefits(categories),
  }
}

export function mapAstroOffersToShopProducts(entries: CollectionEntry<'offers'>[]): ShopProduct[] {
  return entries
    .filter(e => !e.id.startsWith('-'))
    .map(mapAstroOfferToShopProduct)
}
