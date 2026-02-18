import type { CollectionEntry } from 'astro:content'
import type { PastelProduct } from '@features/shop/model/pastel.types'

const PASTEL_GRADIENTS = [
  'bg-gradient-to-br from-rose-100 to-teal-100',
  'bg-gradient-to-br from-amber-100 to-orange-50',
  'bg-gradient-to-br from-blue-100 to-indigo-50',
  'bg-gradient-to-br from-emerald-100 to-teal-50',
  'bg-gradient-to-br from-violet-100 to-fuchsia-50',
  'bg-gradient-to-br from-cyan-100 to-blue-50',
  'bg-gradient-to-br from-fuchsia-100 to-rose-50',
  'bg-gradient-to-br from-lime-100 to-emerald-50',
] as const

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

const hashString = (value: string): number => {
  let hash = 0
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) % 2147483647
  }
  return Math.abs(hash)
}

const pickGradient = (seed: string): string =>
  PASTEL_GRADIENTS[hashString(seed) % PASTEL_GRADIENTS.length] ?? PASTEL_GRADIENTS[0]

const formatPrice = (price: number, currency: string, priceType?: 'from'): string => {
  if (price === 0) return 'Gratuit'
  if (priceType === 'from') return `A partir de ${price} ${currency}`
  return `${price} ${currency}`
}

const getSubtypeSubtitle = (entry: CollectionEntry<'shop'>): string => {
  if (entry.data.type === 'product' && entry.data.productType) {
    return PRODUCT_SUBTITLE_BY_TYPE[entry.data.productType as ProductSubtype]
  }
  if (entry.data.type === 'service' && entry.data.serviceType) {
    return SERVICE_SUBTITLE_BY_TYPE[entry.data.serviceType as ServiceSubtype]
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

export const mapShopEntryToPastelProduct = (entry: CollectionEntry<'shop'>): PastelProduct => {
  const currency = entry.data.currency ?? 'EUR'
  const categories = [...entry.data.categories]

  return {
    id: entry.id,
    slug: entry.id,
    type: entry.data.type,
    title: entry.data.title,
    subtitle: getSubtypeSubtitle(entry),
    description: entry.data.summary ?? entry.data.description,
    price: formatPrice(entry.data.price, currency, entry.data.priceType),
    priceValue: entry.data.price,
    currency,
    categories,
    cover: entry.data.cover,
    gallery: entry.data.gallery ?? [],
    ctaLabel: entry.data.ctaLabel,
    ctaUrl: entry.data.ctaUrl,
    isNew: entry.data.isNew ?? false,
    gradient: pickGradient(entry.id),
    benefits: buildBenefits(categories),
  }
}

export const mapShopEntriesToPastelProducts = (
  entries: CollectionEntry<'shop'>[]
): PastelProduct[] => entries.map(mapShopEntryToPastelProduct)

export const findPastelProductBySlug = (
  entries: CollectionEntry<'shop'>[],
  slug: string
): PastelProduct | null => {
  const entry = entries.find((item) => item.id === slug)
  if (!entry) return null
  return mapShopEntryToPastelProduct(entry)
}
