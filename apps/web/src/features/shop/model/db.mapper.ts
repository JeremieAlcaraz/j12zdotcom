import type { Product } from '@jeremie/domain'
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

const ISO_TO_SYMBOL: Record<string, string> = { eur: '€', usd: '$', gbp: '£' }

const hashString = (value: string): number => {
  let hash = 0
  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) % 2147483647
  }
  return Math.abs(hash)
}

const pickGradient = (seed: string): string =>
  PASTEL_GRADIENTS[hashString(seed) % PASTEL_GRADIENTS.length] ?? PASTEL_GRADIENTS[0]

const formatPrice = (priceCents: number, currencyIso: string, priceType?: 'from'): string => {
  if (priceCents === 0) return 'Gratuit'
  const price = priceCents / 100
  const symbol = ISO_TO_SYMBOL[currencyIso.toLowerCase()] ?? currencyIso.toUpperCase()
  if (priceType === 'from') return `A partir de ${price} ${symbol}`
  return `${price} ${symbol}`
}

const getSubtitle = (product: Product): string => {
  if (product.type === 'product' && product.productType) {
    return PRODUCT_SUBTITLE_BY_TYPE[product.productType] ?? 'Produit choisi avec soin'
  }
  if (product.type === 'service' && product.serviceType) {
    return SERVICE_SUBTITLE_BY_TYPE[product.serviceType] ?? 'Service choisi avec soin'
  }
  return product.type === 'service' ? 'Service choisi avec soin' : 'Produit choisi avec soin'
}

const buildBenefits = (categories: string[]): string[] => {
  const uniqueBenefits: string[] = []

  for (const category of categories) {
    const categoryBenefits = BENEFITS_BY_CATEGORY[category] ?? []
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

export const mapDbProductToPastelProduct = (product: Product): PastelProduct => {
  const categories = [...(product.categories ?? [])]

  return {
    id: product.slug,
    slug: product.slug,
    type: product.type,
    title: product.name,
    subtitle: getSubtitle(product),
    description: product.summary ?? product.description ?? '',
    price: formatPrice(product.priceCents, product.currency, product.priceType),
    priceValue: product.priceCents / 100,
    currency: ISO_TO_SYMBOL[product.currency.toLowerCase()] ?? product.currency.toUpperCase(),
    categories,
    cover: product.cover ?? '',
    gallery: product.gallery ?? [],
    ctaLabel: product.ctaLabel,
    ctaUrl: product.ctaUrl,
    isNew: product.isNew ?? false,
    gradient: pickGradient(product.slug),
    benefits: buildBenefits(categories),
  }
}

export const mapDbProductsToPastelProducts = (products: Product[]): PastelProduct[] =>
  products.map(mapDbProductToPastelProduct)

export const findDbProductBySlug = (products: Product[], slug: string): PastelProduct | null => {
  const product = products.find((p) => p.slug === slug)
  if (!product) return null
  return mapDbProductToPastelProduct(product)
}
