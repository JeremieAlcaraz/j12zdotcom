/**
 * EventRegistrationRepository interface
 */

import type { EventRegistration, CreateEventRegistrationInput, UserEventLog, AppendUserEventLogInput } from "./event.types"

export interface EventRegistrationRepository {
  register(input: CreateEventRegistrationInput): Promise<{ registration: EventRegistration; reinstated: boolean }>
  findByUserAndEvent(userId: string, eventSlug: string): Promise<EventRegistration | null>
  getByEvent(eventSlug: string): Promise<EventRegistration[]>
  getByUser(userId: string): Promise<EventRegistration[]>
  count(eventSlug: string): Promise<number>
  /** Annule l'inscription et, si demandé, rend un Ticket Violet : les deux ensemble ou rien, une seule fois. */
  unregister(userId: string, eventSlug: string, options?: { refundPaidTicket?: boolean }): Promise<{ registrationId: string | null }>
}

export interface UserEventLogRepository {
  append(input: AppendUserEventLogInput): Promise<UserEventLog>
  getByUser(userId: string): Promise<UserEventLog[]>
  getByEntity(entityType: string, entityId: string): Promise<UserEventLog[]>
}
