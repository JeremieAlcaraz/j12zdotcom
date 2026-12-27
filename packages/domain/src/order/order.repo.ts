/**
 * OrderRepository interface
 */

import type { Order, CreateOrderInput, PaidTicketOrderResult } from "./order.types"

export interface OrderRepository {
  list(): Promise<Order[]>
  getBySessionId(stripeSessionId: string): Promise<Order | null>
  create(input: CreateOrderInput): Promise<Order>
  /** Atomic: saves the order and credits one paid ticket to its buyer, or neither. Safe to replay, even concurrently. */
  createWithPaidTicket(input: CreateOrderInput & { buyerUserId: string }): Promise<PaidTicketOrderResult>
}
