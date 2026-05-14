import type { GamificationReason } from "../gamification"
import type { TicketWallet } from "../ticket"

export type CoinTransactionType = "credit" | "debit"
export type CoinTransactionReason = GamificationReason
export type CoinTransactionMetadata = Record<string, unknown>

export interface CoinWallet {
  id: string
  userId: string
  balance: number
  createdAt: Date
  updatedAt: Date
}

export interface LoveCoinLedgerEntry {
  id: string
  userId: string
  type: CoinTransactionType
  amount: number
  reason: CoinTransactionReason
  /** Deterministic key supplied by the caller to prevent double-crediting on retry. */
  idempotencyKey: string | null
  /** Balance snapshot at the time of this transaction. */
  balanceAfter: number
  /** Optional business source details for audit/support/analytics. */
  metadata: CoinTransactionMetadata
  createdAt: Date
}

export interface CreditCoinsInput {
  userId: string
  amount: number
  reason: CoinTransactionReason
  /** Optional idempotency key. If a ledger entry with this key already exists for this user, the operation is a no-op. */
  idempotencyKey?: string
  /** Optional business source details for audit/support/analytics. */
  metadata?: CoinTransactionMetadata
}

export interface DebitCoinsInput {
  userId: string
  amount: number
  reason: CoinTransactionReason
  /** Optional business source details for audit/support/analytics. */
  metadata?: CoinTransactionMetadata
}

export interface RedeemCoinsForPaidTicketInput {
  userId: string
  coinsPerTicket: number
  reason: CoinTransactionReason
  /** Optional business source details for audit/support/analytics. */
  metadata?: CoinTransactionMetadata
}

export interface RedeemCoinsForPaidTicketResult {
  coinWallet: CoinWallet
  ticketWallet: TicketWallet
}

export interface CoinWalletRepository {
  /** Returns the wallet, creating it with balance=0 if it doesn't exist. */
  getOrCreate(userId: string): Promise<CoinWallet>
  getBalance(userId: string): Promise<number>
  /**
   * Credits coins to the wallet and appends a ledger entry.
   * If idempotencyKey is provided and already exists for this user, returns the existing wallet unchanged.
   */
  credit(input: CreditCoinsInput): Promise<CoinWallet>
  /**
   * Debits coins from the wallet and appends a ledger entry.
   * Throws if the current balance is insufficient.
   */
  debit(input: DebitCoinsInput): Promise<CoinWallet>
  /**
   * Atomically debits coins and credits paid tickets in one DB transaction.
   * Throws if the current coin balance is insufficient or either wallet is missing.
   */
  redeemForPaidTicket(input: RedeemCoinsForPaidTicketInput): Promise<RedeemCoinsForPaidTicketResult>
  /** Returns all ledger entries for a user in ascending chronological order. */
  getLedger(userId: string): Promise<LoveCoinLedgerEntry[]>
  /**
   * Counts ledger entries of type 'credit' for a user with a specific reason
   * created after `since`. Used for rate/cap enforcement (e.g. weekly caps).
   */
  countRecentCredits(userId: string, reason: CoinTransactionReason, since: Date): Promise<number>
}
