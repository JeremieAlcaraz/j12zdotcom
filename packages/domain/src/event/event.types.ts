/**
 * Event domain types
 */

import type { BaseEntity } from "@jeremie/shared/base"

export type EventRegistrationStatus = "confirmed" | "cancelled" | "waitlisted"

/**
 * EventRegistration - Inscription d'un utilisateur à un événement
 */
export type EventRegistration = BaseEntity & {
  userId: string
  eventSlug: string
  registeredAt: string
  status: EventRegistrationStatus
}

/**
 * CreateEventRegistrationInput - Données pour créer une inscription
 */
export type CreateEventRegistrationInput = {
  userId: string
  eventSlug: string
  status?: EventRegistrationStatus
}

/**
 * UserEventAction - Actions possibles dans le log d'audit
 */
export type UserEventAction = "registered" | "cancelled" | "reinstated"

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
