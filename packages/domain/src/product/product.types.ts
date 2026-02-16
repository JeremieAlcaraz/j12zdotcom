/**
 * Product domain types
 */

import type { NamedEntity } from "@jeremie/shared/base"

/**
 * Product - Entité complète du domaine
 *
 * Utilise NamedEntity = Identified + Named + Timestamped
 * priceCents stocke le prix en centimes (évite les problèmes de float)
 */
export type Product = NamedEntity & {
  priceCents: number
  description?: string
  sku?: string
}

/**
 * CreateProductInput - Ce qu'on reçoit pour créer un Product
 */
export type CreateProductInput = {
  name: string
  priceCents: number
  description?: string
  sku?: string
}

/**
 * UpdateProductInput - Ce qu'on reçoit pour modifier un Product
 */
export type UpdateProductInput = {
  name?: string
  priceCents?: number
  description?: string
  sku?: string
}
