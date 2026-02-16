/**
 * ProductService - Business logic for Products
 */

import type { ProductRepository } from "./product.repo"
import type { Product, CreateProductInput, UpdateProductInput } from "./product.types"

export type ProductServiceDeps = {
  products: ProductRepository
}

export function makeProductService(deps: ProductServiceDeps) {
  return {
    async list(): Promise<Product[]> {
      return deps.products.list()
    },

    async getById(id: string): Promise<Product | null> {
      if (!id?.trim()) {
        throw new Error("Product ID is required")
      }
      return deps.products.getById(id)
    },

    async getBySku(sku: string): Promise<Product | null> {
      if (!sku?.trim()) {
        throw new Error("SKU is required")
      }
      return deps.products.getBySku(sku.trim().toUpperCase())
    },

    async create(input: CreateProductInput): Promise<Product> {
      // Validation : name requis
      if (!input.name?.trim()) {
        throw new Error("Product name is required and cannot be empty")
      }

      // Validation : price >= 0
      if (input.priceCents < 0) {
        throw new Error("Product price cannot be negative")
      }

      // Validation : SKU unique si fourni
      if (input.sku) {
        const normalizedSku = input.sku.trim().toUpperCase()
        const existing = await deps.products.getBySku(normalizedSku)
        if (existing) {
          throw new Error(`SKU "${normalizedSku}" is already taken`)
        }
      }

      // Normalisation
      const normalized: CreateProductInput = {
        name: input.name.trim(),
        priceCents: input.priceCents,
        description: input.description?.trim() || undefined,
        sku: input.sku?.trim().toUpperCase() || undefined,
      }

      return deps.products.create(normalized)
    },

    async update(id: string, patch: UpdateProductInput): Promise<Product> {
      if (!id?.trim()) {
        throw new Error("Product ID is required")
      }

      // Validation : name non vide si fourni
      if (patch.name !== undefined && !patch.name?.trim()) {
        throw new Error("Product name cannot be empty")
      }

      // Validation : price >= 0 si fourni
      if (patch.priceCents !== undefined && patch.priceCents < 0) {
        throw new Error("Product price cannot be negative")
      }

      // Validation : SKU unique si fourni
      if (patch.sku !== undefined) {
        const normalizedSku = patch.sku.trim().toUpperCase()
        const existing = await deps.products.getBySku(normalizedSku)
        if (existing && existing.id !== id) {
          throw new Error(`SKU "${normalizedSku}" is already taken`)
        }
      }

      // Normalisation
      const normalized: UpdateProductInput = {}
      if (patch.name !== undefined) normalized.name = patch.name.trim()
      if (patch.priceCents !== undefined) normalized.priceCents = patch.priceCents
      if (patch.description !== undefined) normalized.description = patch.description?.trim() || undefined
      if (patch.sku !== undefined) normalized.sku = patch.sku.trim().toUpperCase()

      return deps.products.update(id, normalized)
    },

    async remove(id: string): Promise<void> {
      if (!id?.trim()) {
        throw new Error("Product ID is required")
      }

      const existing = await deps.products.getById(id)
      if (!existing) {
        throw new Error(`Product with id "${id}" not found`)
      }

      return deps.products.remove(id)
    },
  }
}

export type ProductService = ReturnType<typeof makeProductService>
