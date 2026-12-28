/**
 * OrderService - Business logic for Orders
 */

import type { OrderRepository } from "./order.repo"
import type { Order, CreateOrderInput, PaidTicketOrderResult } from "./order.types"

export type OrderServiceDeps = {
  orders: OrderRepository
}

function assertValidOrder(input: CreateOrderInput): void {
  if (!input.stripeSessionId?.trim()) {
    throw new Error("Stripe session ID is required")
  }
  if (!input.customerEmail?.trim()) {
    throw new Error("Customer email is required")
  }
  if (input.amountCents < 0) {
    throw new Error("Amount cannot be negative")
  }
}

export function makeOrderService(deps: OrderServiceDeps) {
  return {
    async list(): Promise<Order[]> {
      return deps.orders.list()
    },

    async getBySessionId(stripeSessionId: string): Promise<Order | null> {
      if (!stripeSessionId?.trim()) {
        throw new Error("Stripe session ID is required")
      }
      return deps.orders.getBySessionId(stripeSessionId)
    },

    /**
     * Crée une commande de façon idempotente.
     * Si la session Stripe a déjà été traitée, retourne la commande existante
     * sans créer de doublon — garantit qu'un webhook rejoué n'entraîne pas
     * deux commandes pour le même paiement.
     */
    async create(input: CreateOrderInput): Promise<{ order: Order; created: boolean }> {
      assertValidOrder(input)

      const existing = await deps.orders.getBySessionId(input.stripeSessionId)
      if (existing) {
        return { order: existing, created: false }
      }

      try {
        const order = await deps.orders.create(input)
        return { order, created: true }
      } catch (error) {
        // Stripe peut envoyer deux fois le même paiement au même instant : l'autre envoi vient de l'enregistrer
        const saved = await deps.orders.getBySessionId(input.stripeSessionId)
        if (saved) return { order: saved, created: false }
        throw error
      }
    },

    /** Enregistre la commande et ajoute son ticket payant ensemble : les deux, ou aucun. Rejouable sans doublon. */
    async createWithPaidTicket(input: CreateOrderInput & { buyerUserId: string }): Promise<PaidTicketOrderResult> {
      assertValidOrder(input)
      return deps.orders.createWithPaidTicket(input)
    },
  }
}

export type OrderService = ReturnType<typeof makeOrderService>
