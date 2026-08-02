export interface TicketWallet {
  id: string
  userId: string
  freeBalance: number
  paidBalance: number
  lastFreeTicketAt: Date | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateTicketWalletInput {
  userId: string
}

export type ConsumeTicketSource = "free" | "paid"

export interface ConsumeTicketResult {
  consumed: boolean
  source: ConsumeTicketSource | null
}

export interface TicketWalletRepository {
  getByUserId(userId: string): Promise<TicketWallet | null>
  getOrCreate(userId: string): Promise<TicketWallet>
  create(input: CreateTicketWalletInput): Promise<TicketWallet>
  /** Atomic: consumes free first, then paid. Returns whether a ticket was consumed and from which balance. */
  consumeOne(userId: string): Promise<ConsumeTicketResult>
  /** Restores one wallet to the current monthly campaign amount and updates lastFreeTicketAt. */
  creditFree(userId: string): Promise<TicketWallet>
  creditPaid(userId: string, amount?: number): Promise<TicketWallet>
  /** Bulk monthly refresh: raises freeBalance to at least the campaign amount without reducing exceptional balances. Returns count of updated wallets. */
  creditFreeAll(): Promise<number>
}
