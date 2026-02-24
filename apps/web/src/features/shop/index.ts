/**
 * Shop Feature - Public API
 *
 * Pastel shop experience (V2)
 */

// V2 UI Components
export { default as AppShell } from './ui/AppShell.astro'
export { CuratorCat } from './ui/CuratorCat'
export { CustomCursor } from './ui/CustomCursor'
export { ParticleButton } from './ui/ParticleButton'
export { ProductCard } from './ui/ProductCard'
export { ProductDetailPage } from './ui/ProductDetailPage'
export { ShopListingView } from './ui/ShopListingView'
export { StatBar } from './ui/StatBar'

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
