import type { CollectionEntry } from 'astro:content'
import type { ShopProduct } from '@features/shop/model/types'

const DEFAULT_BENEFITS = [
  'Eleve instantanement ton environnement avec douceur',
  'Concu avec une attention artisanale aux details',
  'Materiaux durables et respectueux de ton rythme',
  'Pense pour un impact positif qui dure',
] as const

const PRODUCT_SUBTITLE_BY_TYPE = {
  'templates-notion': 'Template premium tout doux',
  musiques: 'Ambiance sonore immersive',
  prompts: 'Pack de prompts choisis avec soin',
  divers: 'Boite a outils digitale',
} as const

const SERVICE_SUBTITLE_BY_TYPE = {
  formation: 'Formation pratique et bienveillante',
  coaching: 'Accompagnement 1:1 en douceur',
  ateliers: 'Atelier pratique',
} as const

const BENEFITS_BY_CATEGORY = {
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
} as const

type ShopCategory = keyof typeof BENEFITS_BY_CATEGORY
type ProductSubtype = keyof typeof PRODUCT_SUBTITLE_BY_TYPE
type ServiceSubtype = keyof typeof SERVICE_SUBTITLE_BY_TYPE

const pickStockCover = (seed: string): string =>
  `https://picsum.photos/seed/${encodeURIComponent(seed)}/800/500`

const formatPrice = (price: number, currency: string, priceType?: 'from'): string => {
  if (price === 0) return 'Gratuit'
  if (priceType === 'from') return `A partir de ${price} ${currency}`
  return `${price} ${currency}`
}

const getSubtypeSubtitle = (entry: CollectionEntry<'offers'>): string => {
  if (entry.data.type === 'product' && entry.data.offerType) {
    return PRODUCT_SUBTITLE_BY_TYPE[entry.data.offerType as ProductSubtype] ?? 'Produit choisi avec soin'
  }
  if (entry.data.type === 'service' && entry.data.offerType) {
    return SERVICE_SUBTITLE_BY_TYPE[entry.data.offerType as ServiceSubtype] ?? 'Service choisi avec soin'
  }
  return entry.data.type === 'service' ? 'Service choisi avec soin' : 'Produit choisi avec soin'
}

const buildBenefits = (categories: string[]): string[] => {
  const uniqueBenefits: string[] = []

  for (const category of categories) {
    const categoryBenefits = BENEFITS_BY_CATEGORY[category as ShopCategory] ?? []
    for (const benefit of categoryBenefits) {
      if (!uniqueBenefits.includes(benefit)) uniqueBenefits.push(benefit)
      if (uniqueBenefits.length >= 4) return uniqueBenefits
    }
  }

  for (const fallback of DEFAULT_BENEFITS) {
    if (!uniqueBenefits.includes(fallback)) uniqueBenefits.push(fallback)
    if (uniqueBenefits.length >= 4) break
  }

  return uniqueBenefits
}

export const mapShopEntryToProduct = (entry: CollectionEntry<'offers'>): ShopProduct => {
  const currency = entry.data.currency ?? 'EUR'
  const categories = [...entry.data.themes]

  return {
    id: entry.id,
    slug: entry.id,
    type: entry.data.type,
    offerType: entry.data.offerType,
    title: entry.data.title,
    subtitle: entry.data.subtitle ?? getSubtypeSubtitle(entry),
    description: entry.data.excerpt ?? entry.data.description,
    price: formatPrice(entry.data.price, currency, entry.data.priceType),
    priceValue: entry.data.price,
    currency,
    categories,
    cover: entry.data.cover || pickStockCover(entry.id),
    gallery: entry.data.gallery ?? [],
    ctaLabel: entry.data.ctaLabel,
    ctaUrl: entry.data.ctaUrl,
    isNew: entry.data.isNew ?? false,
    featured: entry.data.featured ?? false,
    benefits: buildBenefits(categories),
  }
}

export const mapShopEntriesToProducts = (
  entries: CollectionEntry<'offers'>[]
): ShopProduct[] => entries.map(mapShopEntryToProduct)

export const findProductBySlug = (
  entries: CollectionEntry<'offers'>[],
  slug: string
): ShopProduct | null => {
  const entry = entries.find((item) => item.id === slug)
  if (!entry) return null
  return mapShopEntryToProduct(entry)
}
