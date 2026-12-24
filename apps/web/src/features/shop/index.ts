/**
 * Shop Feature - Public API
 */

// UI Components
export { default as AppShell } from './ui/AppShell.astro'
export { CuratorCat } from './ui/CuratorCat'
export { ParticleButton } from './ui/ParticleButton'
export { ProductDetailPage } from './ui/ProductDetailPage'
export { EditorialClientReview } from './ui/EditorialClientReview'
export type { EditorialClientReviewProps } from './ui/EditorialClientReview'
export { EditorialVerticalStepper } from './ui/EditorialVerticalStepper'
export type { EditorialVerticalStepperItem } from './ui/EditorialVerticalStepper'
export { default as ShopLanding } from './ui/ShopLanding.astro'
export { StatBar } from './ui/StatBar'

// Islands
export { default as CuratorCatIsland } from './islands/CuratorCatIsland'
export { default as ShopExperience } from './islands/ShopExperience'

// Models
export type { ShopProduct, ShopProductType } from './model/types'
export {
  findProductBySlug,
  mapShopEntriesToProducts,
  mapShopEntryToProduct,
} from './model/mapper'
