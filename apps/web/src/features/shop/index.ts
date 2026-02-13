/**
 * Shop Feature - Public API
 *
 * Equipment and product catalog management
 */

// UI Components
export { default as EquipmentCard } from './ui/EquipmentCard.astro'
export { default as EquipmentFiltersSidebar } from './ui/EquipmentFiltersSidebar.astro'
export { default as EquipmentGrid } from './ui/EquipmentGrid.astro'
export { default as EquipmentImage } from './ui/EquipmentImage.astro'
export { default as EquipmentSingle } from './ui/EquipmentSingle.astro'
export { default as PriceTag } from './ui/PriceTag.astro'

// Model & Types
export type { EquipmentFilterOption, EquipmentFiltersView } from './model/types'
export { EQUIPMENT_FILTERS } from './model/filters'
