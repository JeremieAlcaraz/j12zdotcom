/**
 * Shop Feature - Public API
 *
 * Pastel shop experience + legacy compatibility layer
 */

// V2 UI Components
export { default as AppShell } from './ui/AppShell.astro'
export { CuratorCat } from './ui/CuratorCat'
export { CustomCursor } from './ui/CustomCursor'
export { ParticleButton } from './ui/ParticleButton'
export { ProductCard } from './ui/ProductCard'
export { ProductDetailPage } from './ui/ProductDetailPage'
export { ShopPage } from './ui/ShopPage'
export { StatBar } from './ui/StatBar'
export { default as EquipmentImage } from './ui/EquipmentImage.astro'

// V2 Islands
export { default as CuratorCatIsland } from './islands/CuratorCatIsland'
export { default as ShopExperience } from './islands/ShopExperience'

// V2 Models
export type { PastelProduct, PastelProductType, ShopExperienceView } from './model/pastel.types'
export {
  findPastelProductBySlug,
  mapShopEntriesToPastelProducts,
  mapShopEntryToPastelProduct,
} from './model/pastel.mapper'

// Legacy components (V1)
export { default as LegacyEquipmentCard } from './legacy/ui/EquipmentCard.astro'
export { default as LegacyEquipmentFiltersSidebar } from './legacy/ui/EquipmentFiltersSidebar.astro'
export { default as LegacyEquipmentGrid } from './legacy/ui/EquipmentGrid.astro'
export { default as LegacyEquipmentSingle } from './ui/EquipmentSingle.astro'
export { default as LegacyPriceTag } from './ui/PriceTag.astro'
export type { EquipmentFilterOption, EquipmentFiltersView } from './legacy/model/types'
export { EQUIPMENT_FILTERS as LEGACY_EQUIPMENT_FILTERS } from './legacy/model/filters'
