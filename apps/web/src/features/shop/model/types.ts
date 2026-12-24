import type { PriceType } from '@/content/model'

export type ShopProductType = 'product' | 'service'

export type ShopProduct = {
  id: string
  slug: string
  type: ShopProductType
  offerType?: string
  title: string
  metaTitle?: string
  metaDescription?: string
  seoImage?: string
  subtitle: string
  description: string
  price: string
  priceValue: number
  priceType?: PriceType
  currency: string
  categories: string[]
  cover: string
  gallery: string[]
  ctaLabel?: string
  ctaUrl?: string
  isNew: boolean
  featured: boolean
  benefits: string[]
}

export type ShopExperienceView = 'listing' | 'detail'
