import { describe, expect, it } from "bun:test"

import {
  GAMIFICATION_MONTHLY_FREE_TICKET_RULE,
  GAMIFICATION_REWARD_RULES,
  GAMIFICATION_TICKET_REDEMPTION_RULE,
} from "./gamification.rules"

const rewardEntries = Object.entries(GAMIFICATION_REWARD_RULES)

describe("gamification reward rules", () => {
  it("keeps the canonical reward amounts and reasons stable", () => {
    expect(GAMIFICATION_REWARD_RULES.profileCompleted).toMatchObject({
      reason: "profile_completed",
      amount: 15,
      category: "profile",
      idempotencyStrategy: "once_per_user",
    })

    expect(GAMIFICATION_REWARD_RULES.commentApproved).toMatchObject({
      reason: "comment_approved",
      amount: 5,
      category: "comment",
      idempotencyStrategy: "once_per_comment",
    })

    expect(GAMIFICATION_REWARD_RULES.eventAttended).toMatchObject({
      reason: "event_attended",
      amount: 10,
      category: "event",
      idempotencyStrategy: "once_per_event_attendance",
    })

    expect(GAMIFICATION_REWARD_RULES.testimonialWritten).toMatchObject({
      reason: "testimonial_written",
      amount: 30,
      category: "testimonial",
      idempotencyStrategy: "once_per_testimonial",
    })

    expect(GAMIFICATION_REWARD_RULES.testimonialVideo).toMatchObject({
      reason: "testimonial_video",
      amount: 60,
      category: "testimonial",
      idempotencyStrategy: "once_per_testimonial",
    })
  })

  it("keeps the public comment cap aligned with the guide", () => {
    expect(GAMIFICATION_REWARD_RULES.commentApproved.cap).toEqual({
      maxCredits: 3,
      windowDays: 7,
    })
  })

  it("defines unique snake_case ledger reasons", () => {
    const reasons = rewardEntries.map(([, rule]) => rule.reason)
    const uniqueReasons = new Set(reasons)

    expect(uniqueReasons.size).toBe(reasons.length)
    for (const reason of reasons) {
      expect(reason).toMatch(/^[a-z]+(?:_[a-z]+)*$/)
    }
  })

  it("only defines positive whole-number reward amounts", () => {
    for (const [key, rule] of rewardEntries) {
      expect(rule.amount, `${key} amount`).toBeGreaterThan(0)
      expect(Number.isInteger(rule.amount), `${key} amount should be an integer`).toBe(true)
    }
  })
})

describe("gamification ticket rules", () => {
  it("keeps the Love Coins to Ticket Violet redemption contract stable", () => {
    expect(GAMIFICATION_TICKET_REDEMPTION_RULE).toMatchObject({
      reason: "ticket_redemption",
      coinsPerTicket: 100,
      ticketKind: "paid",
      label: "Échange Love Coins contre Ticket Violet",
    })
  })

  it("keeps the monthly free Ticket Rose contract stable", () => {
    expect(GAMIFICATION_MONTHLY_FREE_TICKET_RULE).toMatchObject({
      ticketKind: "free",
      grantedBalance: 1,
      cumulative: false,
      label: "Ticket Rose mensuel gratuit",
    })
  })
})
