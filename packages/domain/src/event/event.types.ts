/**
 * Event domain types
 */

import type { BaseEntity } from "@jeremie/shared/base"

export type EventRegistrationStatus = "confirmed" | "cancelled" | "waitlisted"

export type ScheduledReminderKind = "confirmation" | "reminder_d1" | "reminder_h1" | "post_event_h1"

export type ScheduledReminderStatus = "pending" | "sent" | "cancelled" | "failed"

export type ScheduledReminder = {
  kind: ScheduledReminderKind
  scheduledAt: string
  status: ScheduledReminderStatus
  sentAt?: string | null
  cancelledAt?: string | null
  failedAt?: string | null
  error?: string | null
}

/**
 * EventRegistration - Inscription d'un utilisateur à un événement
 */
export type EventRegistration = BaseEntity & {
  userId: string
  eventSlug: string
  registeredAt: string
  status: EventRegistrationStatus
  scheduledReminders: ScheduledReminder[]
}

/**
 * CreateEventRegistrationInput - Données pour créer une inscription
 */
export type CreateEventRegistrationInput = {
  userId: string
  eventSlug: string
  status?: EventRegistrationStatus
  scheduledReminders?: ScheduledReminder[]
}

/**
 * UserEventAction - Actions possibles dans le log d'audit
 */
export type UserEventAction =
  | "registered"
  | "cancelled"
  | "reinstated"
  | "email_confirmation_sent"
  | "email_reminder_d1_sent"
  | "email_reminder_h1_sent"
  | "email_post_event_h1_sent"
  | "email_meeting_fallback_sent"
  | "coin_event_attended"

/**
 * UserEventLog - Entrée immuable dans la table d'audit
 */
export type UserEventLog = {
  id: string
  userId: string
  entityType: string
  entityId: string
  action: UserEventAction
  metadata: Record<string, unknown>
  occurredAt: string
}

/**
 * AppendUserEventLogInput - Données pour créer une entrée de log
 */
export type AppendUserEventLogInput = {
  userId: string
  entityType: string
  entityId: string
  action: UserEventAction
  metadata?: Record<string, unknown>
}
