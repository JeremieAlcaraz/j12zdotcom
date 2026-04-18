/**
 * Order domain types
 */

import type { BaseEntity } from "@jeremie/shared/base"

export type OrderPaymentStatus = "paid" | "expired" | "failed"

/**
 * Order - Commande issue d'un paiement Stripe réussi
 */
export type Order = BaseEntity & {
  stripeSessionId: string
  stripeEventId?: string
  stripePaymentIntentId?: string
  stripePriceId?: string
  customerEmail: string
  buyerUserId?: string
  amountCents: number
  currency: string
  paymentStatus: OrderPaymentStatus
  productSlug?: string
  offerPriceVersion?: number
  productName?: string
}

/**
 * CreateOrderInput - Données reçues depuis le webhook Stripe
 */
export type CreateOrderInput = {
  stripeSessionId: string
  stripeEventId?: string
  stripePaymentIntentId?: string
  stripePriceId?: string
  customerEmail: string
  buyerUserId?: string
  amountCents: number
  currency: string
  paymentStatus: OrderPaymentStatus
  productSlug?: string
  offerPriceVersion?: number
  productName?: string
}
