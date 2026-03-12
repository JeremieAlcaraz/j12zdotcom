/**
 * OrderRepository interface
 */

import type { Order, CreateOrderInput } from "./order.types"

export interface OrderRepository {
  list(): Promise<Order[]>
  getBySessionId(stripeSessionId: string): Promise<Order | null>
  create(input: CreateOrderInput): Promise<Order>
}
