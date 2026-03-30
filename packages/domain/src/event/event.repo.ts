/**
 * EventRegistrationRepository interface
 */

import type { EventRegistration, CreateEventRegistrationInput, UserEventLog, AppendUserEventLogInput } from "./event.types"

export interface EventRegistrationRepository {
  register(input: CreateEventRegistrationInput): Promise<{ registration: EventRegistration; reinstated: boolean }>
  getByEvent(eventSlug: string): Promise<EventRegistration[]>
  getByUser(userId: string): Promise<EventRegistration[]>
  count(eventSlug: string): Promise<number>
  unregister(userId: string, eventSlug: string): Promise<{ registrationId: string | null }>
  markReminderSent(
    userId: string,
    eventSlug: string,
    kind: "confirmation" | "reminder_d1" | "reminder_h1" | "post_event_h1",
    sentAt?: Date
  ): Promise<void>
}

export interface UserEventLogRepository {
  append(input: AppendUserEventLogInput): Promise<UserEventLog>
  getByUser(userId: string): Promise<UserEventLog[]>
  getByEntity(entityType: string, entityId: string): Promise<UserEventLog[]>
}
