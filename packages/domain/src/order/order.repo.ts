/**
 * OrderRepository interface
 */

import type { Order, CreateOrderInput, PaidTicketOrderResult } from "./order.types"

export interface OrderRepository {
  list(): Promise<Order[]>
  getBySessionId(stripeSessionId: string): Promise<Order | null>
  /**
   * Newest first: the member's own orders, plus orders without a buyer paid with `verifiedEmail`.
   * Only pass an email the member has proven to own.
   */
  listForMember(member: { userId: string; verifiedEmail?: string }): Promise<Order[]>
  create(input: CreateOrderInput): Promise<Order>
  /** Fills in a missing product name. Never replaces an existing one. */
  setMissingProductName(stripeSessionId: string, productName: string): Promise<void>
  /** Atomic: saves the order and credits one paid ticket to its buyer, or neither. Safe to replay, even concurrently. */
  createWithPaidTicket(input: CreateOrderInput & { buyerUserId: string }): Promise<PaidTicketOrderResult>
}
