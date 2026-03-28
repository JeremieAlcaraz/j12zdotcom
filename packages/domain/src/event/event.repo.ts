/**
 * EventRegistrationRepository interface
 */

import type { EventRegistration, CreateEventRegistrationInput } from "./event.types"

export interface EventRegistrationRepository {
  register(input: CreateEventRegistrationInput): Promise<EventRegistration>
  getByEvent(eventSlug: string): Promise<EventRegistration[]>
  getByUser(userId: string): Promise<EventRegistration[]>
  count(eventSlug: string): Promise<number>
  unregister(userId: string, eventSlug: string): Promise<void>
}
