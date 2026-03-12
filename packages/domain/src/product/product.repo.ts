/**
 * ProductRepository interface
 */

import type { Product, UpsertProductInput, UpdateProductInput } from "./product.types"

export interface ProductRepository {
  /** Tous les produits (draft inclus) */
  list(): Promise<Product[]>
  /** Produits visibles dans le shop (draft: false) */
  listPublished(): Promise<Product[]>
  getById(id: string): Promise<Product | null>
  getBySlug(slug: string): Promise<Product | null>
  /** Upsert par slug — crée ou met à jour (utilisé par sync Notion) */
  upsert(input: UpsertProductInput): Promise<Product>
  create(input: UpsertProductInput): Promise<Product>
  update(id: string, patch: UpdateProductInput): Promise<Product>
  remove(id: string): Promise<void>
}
