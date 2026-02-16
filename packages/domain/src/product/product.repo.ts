/**
 * ProductRepository interface
 */

import type { Product, CreateProductInput, UpdateProductInput } from "./product.types"

export interface ProductRepository {
  list(): Promise<Product[]>
  getById(id: string): Promise<Product | null>
  getBySku(sku: string): Promise<Product | null>
  create(input: CreateProductInput): Promise<Product>
  update(id: string, patch: UpdateProductInput): Promise<Product>
  remove(id: string): Promise<void>
}
