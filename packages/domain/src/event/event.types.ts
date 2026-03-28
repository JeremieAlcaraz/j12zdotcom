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
