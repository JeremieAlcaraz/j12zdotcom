/**
 * ProductService - Business logic for Products
 */

import type { ProductRepository } from "./product.repo"
import type { Product, UpsertProductInput, UpdateProductInput } from "./product.types"

export type ProductServiceDeps = {
  products: ProductRepository
}

export function makeProductService(deps: ProductServiceDeps) {
  return {
    async list(): Promise<Product[]> {
      return deps.products.list()
    },

    async listPublished(): Promise<Product[]> {
      return deps.products.listPublished()
    },

    async getById(id: string): Promise<Product | null> {
      if (!id?.trim()) throw new Error("Product ID is required")
      return deps.products.getById(id)
    },

    async getBySlug(slug: string): Promise<Product | null> {
      if (!slug?.trim()) throw new Error("Product slug is required")
      return deps.products.getBySlug(slug.trim())
    },

    async upsert(input: UpsertProductInput): Promise<Product> {
      if (!input.slug?.trim()) throw new Error("Product slug is required")
      if (!input.name?.trim()) throw new Error("Product name is required")
      if (input.priceCents < 0) throw new Error("Product price cannot be negative")

      return deps.products.upsert({
        ...input,
        slug: input.slug.trim(),
        name: input.name.trim(),
        currency: (input.currency ?? "eur").toLowerCase(),
        categories: input.categories ?? [],
        gallery: input.gallery ?? [],
        isNew: input.isNew ?? false,
        draft: input.draft ?? false,
      })
    },

    async create(input: UpsertProductInput): Promise<Product> {
      return this.upsert(input)
    },

    async update(id: string, patch: UpdateProductInput): Promise<Product> {
      if (!id?.trim()) throw new Error("Product ID is required")
      if (patch.name !== undefined && !patch.name?.trim()) {
        throw new Error("Product name cannot be empty")
      }
      if (patch.priceCents !== undefined && patch.priceCents < 0) {
        throw new Error("Product price cannot be negative")
      }
      return deps.products.update(id, patch)
    },

    async remove(id: string): Promise<void> {
      if (!id?.trim()) throw new Error("Product ID is required")
      const existing = await deps.products.getById(id)
      if (!existing) throw new Error(`Product with id "${id}" not found`)
      return deps.products.remove(id)
    },
  }
}

export type ProductService = ReturnType<typeof makeProductService>
