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
  'Instantly elevates your environment',
  'Crafted with mindful attention to detail',
  'Sustainable and eco-friendly materials',
  'Designed for long-lasting impact',
] as const

const PRODUCT_SUBTITLE_BY_TYPE = {
  'templates-notion': 'Premium Template',
  musiques: 'Immersive Soundscape',
  prompts: 'Curated Prompt Pack',
  divers: 'Digital Toolkit',
} as const

const SERVICE_SUBTITLE_BY_TYPE = {
  formation: 'Practical Training',
  coaching: '1-on-1 Guidance',
  ateliers: 'Hands-on Workshop',
} as const

const BENEFITS_BY_CATEGORY = {
  notion: [
    'Clear structure for your daily flow',
    'Actionable views without overload',
    'Easier decisions with cleaner information',
  ],
  automatisation: [
    'Less repetitive tasks, more focus time',
    'Reliable routines that reduce friction',
    'Scales with your workflow growth',
  ],
  ai: [
    'Faster ideation with better prompts',
    'Sharper outputs with less trial and error',
    'Confident AI usage in daily work',
  ],
  sante: [
    'Health signals become easier to track',
    'Smoother habits with lower cognitive load',
    'A calmer rhythm for better consistency',
  ],
  'prendre-soin': [
    'Supports a calmer, sustainable pace',
    'Reduces digital fatigue and noise',
    'Builds routines that feel lighter',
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
  if (price === 0) return 'Free'
  if (priceType === 'from') return `From ${price} ${currency}`
  return `${price} ${currency}`
}

const getSubtypeSubtitle = (entry: CollectionEntry<'shop'>): string => {
  if (entry.data.type === 'product' && entry.data.productType) {
    return PRODUCT_SUBTITLE_BY_TYPE[entry.data.productType as ProductSubtype]
  }
  if (entry.data.type === 'service' && entry.data.serviceType) {
    return SERVICE_SUBTITLE_BY_TYPE[entry.data.serviceType as ServiceSubtype]
  }
  return entry.data.type === 'service' ? 'Curated Service' : 'Curated Product'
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

