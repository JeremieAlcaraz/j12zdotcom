/**
 * Offer domain exports (canonical commerce naming)
 */

export type { Offer, OfferKind, UpsertOfferInput, CreateOfferInput, UpdateOfferInput } from "./offer.types"
export type { OfferRepository } from "./offer.repo"
export { makeOfferService, type OfferService, type OfferServiceDeps } from "./offer.service"
export { ProductCreateSchema as OfferCreateSchema, ProductUpdateSchema as OfferUpdateSchema } from "../product/product.schemas"
