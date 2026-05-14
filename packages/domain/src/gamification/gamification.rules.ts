import type {
  GamificationMonthlyFreeTicketRule,
  GamificationRewardRule,
  GamificationTicketRedemptionRule,
} from "./gamification.types"

export const GAMIFICATION_REWARD_RULES = {
  profileCompleted: {
    reason: "profile_completed",
    amount: 15,
    category: "profile",
    label: "Profil complété",
    idempotencyStrategy: "once_per_user",
  },
  commentApproved: {
    reason: "comment_approved",
    amount: 5,
    category: "comment",
    label: "Commentaire approuvé",
    idempotencyStrategy: "once_per_comment",
    cap: {
      maxCredits: 3,
      windowDays: 7,
    },
  },
  eventAttended: {
    reason: "event_attended",
    amount: 10,
    category: "event",
    label: "Participation event confirmée",
    idempotencyStrategy: "once_per_event_attendance",
  },
  testimonialWritten: {
    reason: "testimonial_written",
    amount: 30,
    category: "testimonial",
    label: "Témoignage écrit approuvé",
    idempotencyStrategy: "once_per_testimonial",
  },
  testimonialVideo: {
    reason: "testimonial_video",
    amount: 60,
    category: "testimonial",
    label: "Témoignage vidéo approuvé",
    idempotencyStrategy: "once_per_testimonial",
  },
} as const satisfies Record<string, GamificationRewardRule>

export const GAMIFICATION_TICKET_REDEMPTION_RULE = {
  reason: "ticket_redemption",
  coinsPerTicket: 100,
  ticketKind: "paid",
  label: "Échange Love Coins contre Ticket Violet",
} as const satisfies GamificationTicketRedemptionRule

export const GAMIFICATION_MONTHLY_FREE_TICKET_RULE = {
  ticketKind: "free",
  grantedBalance: 1,
  cumulative: false,
  label: "Ticket Rose mensuel gratuit",
} as const satisfies GamificationMonthlyFreeTicketRule

export const GAMIFICATION_RULES = {
  rewards: GAMIFICATION_REWARD_RULES,
  ticketRedemption: GAMIFICATION_TICKET_REDEMPTION_RULE,
  monthlyFreeTicket: GAMIFICATION_MONTHLY_FREE_TICKET_RULE,
} as const

export type GamificationRewardKey = keyof typeof GAMIFICATION_REWARD_RULES
export type GamificationRewardReason = (typeof GAMIFICATION_REWARD_RULES)[GamificationRewardKey]["reason"]
export type GamificationRedemptionReason = typeof GAMIFICATION_TICKET_REDEMPTION_RULE.reason
export type GamificationReason = GamificationRewardReason | GamificationRedemptionReason
