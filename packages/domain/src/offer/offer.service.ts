/**
 * OfferService - Business logic for Offers (canonical naming)
 */

import type { OfferRepository } from "./offer.repo"
import type { Offer, UpsertOfferInput, UpdateOfferInput } from "./offer.types"

export type OfferServiceDeps = {
  offers: OfferRepository
}

export function makeOfferService(deps: OfferServiceDeps) {
  return {
    async list(): Promise<Offer[]> {
      return deps.offers.list()
    },

    async listPublished(): Promise<Offer[]> {
      return deps.offers.listPublished()
    },

    async getById(id: string): Promise<Offer | null> {
      if (!id?.trim()) throw new Error("Offer ID is required")
      return deps.offers.getById(id)
    },

    async getBySlug(slug: string): Promise<Offer | null> {
      if (!slug?.trim()) throw new Error("Offer slug is required")
      return deps.offers.getBySlug(slug.trim())
    },

    async upsert(input: UpsertOfferInput): Promise<Offer> {
      if (!input.slug?.trim()) throw new Error("Offer slug is required")
      if (!input.name?.trim()) throw new Error("Offer name is required")
      if (input.priceCents < 0) throw new Error("Offer price cannot be negative")

      return deps.offers.upsert({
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

    async create(input: UpsertOfferInput): Promise<Offer> {
      return this.upsert(input)
    },

    async update(id: string, patch: UpdateOfferInput): Promise<Offer> {
      if (!id?.trim()) throw new Error("Offer ID is required")
      if (patch.name !== undefined && !patch.name?.trim()) {
        throw new Error("Offer name cannot be empty")
      }
      if (patch.priceCents !== undefined && patch.priceCents < 0) {
        throw new Error("Offer price cannot be negative")
      }
      return deps.offers.update(id, patch)
    },

    async remove(id: string): Promise<void> {
      if (!id?.trim()) throw new Error("Offer ID is required")
      const existing = await deps.offers.getById(id)
      if (!existing) throw new Error(`Offer with id \"${id}\" not found`)
      return deps.offers.remove(id)
    },
  }
}

export type OfferService = ReturnType<typeof makeOfferService>
