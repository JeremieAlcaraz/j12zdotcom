/**
 * OfferRepository interface (canonical naming)
 */

import type { Offer, UpsertOfferInput, UpdateOfferInput } from "./offer.types"

export interface OfferRepository {
  list(): Promise<Offer[]>
  listPublished(): Promise<Offer[]>
  getById(id: string): Promise<Offer | null>
  getBySlug(slug: string): Promise<Offer | null>

  upsert(input: UpsertOfferInput): Promise<Offer>
  create(input: UpsertOfferInput): Promise<Offer>
  update(id: string, patch: UpdateOfferInput): Promise<Offer>
  remove(id: string): Promise<void>
}
