export type GamificationRewardCategory = "profile" | "comment" | "event" | "testimonial"

export type GamificationIdempotencyStrategy =
  | "once_per_user"
  | "once_per_comment"
  | "once_per_event_attendance"
  | "once_per_testimonial"

export interface GamificationRewardRule {
  readonly reason: string
  readonly amount: number
  readonly category: GamificationRewardCategory
  readonly label: string
  readonly idempotencyStrategy: GamificationIdempotencyStrategy
  readonly cap?: {
    readonly maxCredits: number
    readonly windowDays: number
  }
}

export interface GamificationTicketRedemptionRule {
  readonly reason: string
  readonly coinsPerTicket: number
  readonly ticketKind: "paid"
  readonly label: string
}

export interface GamificationMonthlyFreeTicketRule {
  readonly ticketKind: "free"
  readonly grantedBalance: number
  readonly cumulative: false
  readonly label: string
}

export interface GamificationWalletDto {
  readonly freeBalance: number
  readonly paidBalance: number
  readonly coinBalance: number
  readonly canRedeemTicket: boolean
  readonly coinsPerTicket: number
  readonly nextTicketCoinsRemaining: number
}
