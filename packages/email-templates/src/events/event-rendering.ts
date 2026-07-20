import type { CalendarEventInput, EmailAttachment } from "@jeremie/mailing"
import { generateIcs, googleCalendarUrl, outlookWebUrl } from "@jeremie/mailing"
import type { EventEmailData, EventLifecycleTemplate } from "../types"

declare const process: {
  env: {
    EMAIL_FROM?: string
  }
}

const EVENT_ORGANIZER_NAME = "Jérémie Alcaraz"
const DEFAULT_EVENT_ORGANIZER_EMAIL = "no-reply@mail.jeremiealcaraz.com"

function eventOrganizerEmail(): string {
  return process.env.EMAIL_FROM?.trim() || DEFAULT_EVENT_ORGANIZER_EMAIL
}

export type EventRenderContext = {
  eventTitle: string
  userName: string
  greeting: string
  eventDate: string | null
  eventUrl: string
  testimonialUrl: string
  eventsUrl: string
  loveCoinsUrl: string
  loveCoinImageUrl: string
  eventLocation: string
  eventMeetingUrl: string | null
  telegramEventsChannelUrl: string | null
  gcalUrl: string | null
  appleCalendarUrl: string | null
  outlookUrl: string | null
  icsContent: string | null
  jsonLd: string | null
  attachments: EmailAttachment[]
}

export function formatEventDate(value?: string | null): string | null {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date)
}

function schemaDateTime(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
    timeZoneName: "shortOffset",
  }).formatToParts(date)

  const part = (type: string) => parts.find(item => item.type === type)?.value ?? ""
  const offsetLabel = part("timeZoneName") || "GMT+0"
  const offsetMatch = offsetLabel.match(/^GMT([+-])(\d{1,2})(?::?(\d{2}))?$/)
  const offset = offsetMatch
    ? `${offsetMatch[1]}${offsetMatch[2].padStart(2, "0")}:${offsetMatch[3] ?? "00"}`
    : "Z"

  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}:${part("second")}${offset}`
}

function absoluteUrl(origin: string, path: string): string {
  if (!origin) return ""
  return `${origin.replace(/\/+$/, "")}${path.startsWith("/") ? path : `/${path}`}`
}

function publicOriginFrom(...values: Array<string | null | undefined>): string {
  for (const value of values) {
    if (!value) continue
    try {
      const url = new URL(value)
      return url.origin
    } catch {
      // Ignore relative or malformed URLs; email CTAs should remain absolute when a source URL is available.
    }
  }
  return ""
}

export function lifecycleDescription(template: EventLifecycleTemplate, eventUrl: string): string {
  const label = template === "event_reminder_d1"
    ? "Rappel J-1"
    : template === "event_reminder_h1"
      ? "Rappel H-1"
      : template === "event_post_event_h1"
        ? "Merci pour votre participation"
        : "Inscription confirmée"
  return `${label} — ${eventUrl || ""}`.trim()
}

export function createEventRenderContext({
  to,
  template,
  data,
}: {
  to: string
  template: EventLifecycleTemplate
  data: EventEmailData
}): EventRenderContext {
  const eventTitle = data.eventTitle?.trim() || data.eventSlug
  const userName = data.userName?.trim() || ""
  const greeting = userName ? `Bonjour ${userName},` : "Bonjour,"
  const eventDate = formatEventDate(data.eventStartAt)
  const eventUrl = data.eventUrl?.trim() || ""
  const testimonialUrl = data.testimonialUrl?.trim() || ""
  const origin = publicOriginFrom(eventUrl, testimonialUrl)
  const eventsUrl = absoluteUrl(origin, "/events")
  const loveCoinsUrl = absoluteUrl(origin, "/blog/love-coins")
  const loveCoinImageUrl = "https://jeremiealcaraz.com/covers/blog/love-coins.jpg"
  const eventLocation = data.eventLocation?.trim() || ""
  const eventMeetingUrl = data.eventMeetingUrl?.trim() || null
  const telegramEventsChannelUrl = data.telegramEventsChannelUrl?.trim() || null

  const startAt = data.eventStartAt ? new Date(data.eventStartAt) : null
  const endAt = data.eventEndAt ? new Date(data.eventEndAt) : null
  const hasDate = startAt && !Number.isNaN(startAt.getTime())

  let icsContent: string | null = null
  let gcalUrl: string | null = null
  let appleCalendarUrl: string | null = null
  let outlookUrl: string | null = null

  if (hasDate) {
    const calInput: CalendarEventInput = {
      uid: `${data.eventSlug}-${to ?? "user"}`,
      title: eventTitle,
      description: lifecycleDescription(template, eventUrl),
      location: eventMeetingUrl ?? (eventLocation || null),
      url: eventUrl || null,
      startAt: startAt!,
      endAt: endAt && !Number.isNaN(endAt.getTime()) ? endAt : null,
      timezone: "Europe/Paris",
      organizerEmail: eventOrganizerEmail(),
      organizerName: EVENT_ORGANIZER_NAME,
      attendeeEmail: to,
      attendeeName: userName || "Participant",
    }
    icsContent = generateIcs(calInput)
    gcalUrl = googleCalendarUrl(calInput)
    appleCalendarUrl = eventUrl ? `${eventUrl.replace(/\/+$/, "")}.ics` : null
    outlookUrl = outlookWebUrl(calInput)
  }

  const eventJsonLdLocation = eventMeetingUrl
    ? { "@type": "VirtualLocation", "url": eventMeetingUrl }
    : eventLocation
      ? { "@type": "Place", "name": eventLocation }
      : undefined

  const jsonLd = template === "event_confirmation" && hasDate
    ? JSON.stringify({
        "@context": "https://schema.org",
        "@type": "EventReservation",
        "reservationNumber": data.reservationNumber ?? data.eventSlug,
        "reservationStatus": "https://schema.org/ReservationConfirmed",
        "underName": {
          "@type": "Person",
          "name": userName || "Participant",
          ...(to ? { "email": to } : {}),
        },
        "reservationFor": {
          "@type": "Event",
          "name": eventTitle,
          "startDate": schemaDateTime(data.eventStartAt!),
          ...(data.eventEndAt ? { "endDate": schemaDateTime(data.eventEndAt) } : {}),
          ...(eventJsonLdLocation ? { "location": eventJsonLdLocation } : {}),
          ...(eventUrl ? { "url": eventUrl } : {}),
          "organizer": {
            "@type": "Organization",
            "name": EVENT_ORGANIZER_NAME,
            "email": eventOrganizerEmail(),
          },
        },
      })
    : null

  return {
    eventTitle,
    userName,
    greeting,
    eventDate,
    eventUrl,
    testimonialUrl,
    eventsUrl,
    loveCoinsUrl,
    loveCoinImageUrl,
    eventLocation,
    eventMeetingUrl,
    telegramEventsChannelUrl,
    gcalUrl,
    appleCalendarUrl,
    outlookUrl,
    icsContent,
    jsonLd,
    attachments: icsContent
      ? [{ filename: `${data.eventSlug}.ics`, content: icsContent, contentType: "text/calendar; charset=utf-8; method=REQUEST" }]
      : [],
  }
}
