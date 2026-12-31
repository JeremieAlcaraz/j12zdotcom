/**
 * Types dérivés du schéma Content Collection `events`.
 * Source unique de vérité pour toute la feature events.
 */

import type { EventLevel, EventPrerequisites } from '@/content/model'
import type { PageTone } from '@shared/types/pageTone'

export type { EventLevel, EventPrerequisiteTool, EventPrerequisites } from '@/content/model'

export interface EventCard {
  id: string
  title: string
  eventDate: string
  eventEndDate?: string
  location?: string
  image: string
  themes?: string[]
  category?: string
  isPast?: boolean
  format?: string
  excerpt?: string
  replayUrl?: string
  level?: EventLevel
  prerequisites?: EventPrerequisites
}

export interface RelatedEvent {
  id: string
  title: string
  eventDate: string
  date: string
  image: string
  /** Fond du dessin ; sans lui, `image` est une couverture plein cadre. */
  tone?: PageTone
}

export interface EventHost {
  name: string
  avatar: string
  role: string
}

export interface EventAttendee {
  id: string
  name: string
  avatar: string
  role: string
}

export interface EventDetail extends EventCard {
  time?: string
  format?: string
  formatDetails?: string
  description?: string
  meetingUrl?: string | null
  replayUrl?: string
  host: EventHost
  group?: {
    name: string
    rating?: number
    reviews?: number
    logo?: string
  }
  attendeesCount?: number
  capacity?: number
  attendees?: EventAttendee[]
  /** Les autres événements à venir, du plus proche au plus lointain. */
  upcomingEvents?: RelatedEvent[]
  replays?: RelatedEvent[]
}
