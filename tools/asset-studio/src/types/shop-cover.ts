export type ShopCoverPreset = 'template' | 'service' | 'ticket'

export type ShopCoverVariant = 'cover' | 'cover-square' | 'gallery-1' | 'gallery-2' | 'hero' | 'calendar-block'

export type ShopCoverTypology =
  | 'service-standard'
  | 'service-déclaratif'
  | 'produit-standard'
  | 'ticket-déclaratif'

export type ShopCoverFormat =
  | 'portrait' // 4:5
  | 'square' // 1:1
  | 'hero' // 16:9
  | 'calendar' // 16:9

export interface ShopCoverSpec {
  slug: string
  title: string
  typology: ShopCoverTypology
  preset: ShopCoverPreset
  variant: ShopCoverVariant
  format: ShopCoverFormat
  imageDataUri?: string
}
