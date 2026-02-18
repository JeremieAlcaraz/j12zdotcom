export type PastelProductType = 'product' | 'service'

export type PastelProduct = {
  id: string
  slug: string
  type: PastelProductType
  title: string
  subtitle: string
  description: string
  price: string
  priceValue: number
  currency: string
  categories: string[]
  cover: string
  gallery: string[]
  ctaLabel?: string
  ctaUrl?: string
  isNew: boolean
  gradient: string
  benefits: string[]
}

export type ShopExperienceView = 'listing' | 'detail'
