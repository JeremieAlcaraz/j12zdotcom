/**
 * Offer domain types (canonical commerce naming)
 *
 * Transitional aliases mapped to existing Product* types.
 */

import type {
  Product,
  ProductKind,
  UpsertProductInput,
  CreateProductInput,
  UpdateProductInput,
} from "../product/product.types"

export type OfferKind = ProductKind
export type Offer = Product
export type UpsertOfferInput = UpsertProductInput
export type CreateOfferInput = CreateProductInput
export type UpdateOfferInput = UpdateProductInput
