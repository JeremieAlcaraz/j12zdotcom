import type { CalendarEventInput, EmailAttachment } from "@jeremie/mailing"
import { generateIcs, googleCalendarUrl, outlookWebUrl } from "@jeremie/mailing"
import type { EventEmailData, EventLifecycleTemplate } from "../types"

declare const process: {
  env: {
    EMAIL_FROM?: string
  }
}

export type EventRenderContext = {
  eventTitle: string
  userName: string
  greeting: string
  eventDate: string | null
  eventUrl: string
  testimonialUrl: string
  eventLocation: string
  eventMeetingUrl: string | null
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

function isoWithTz(value: string): string {
  return new Date(value).toISOString()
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
  const eventLocation = data.eventLocation?.trim() || ""
  const eventMeetingUrl = data.eventMeetingUrl?.trim() || null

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
      organizerEmail: process.env.EMAIL_FROM ?? null,
      organizerName: "Jérémie",
      attendeeEmail: to,
      attendeeName: userName || "Participant",
    }
    icsContent = generateIcs(calInput)
    gcalUrl = googleCalendarUrl(calInput)
    appleCalendarUrl = `data:text/calendar;charset=utf-8,${encodeURIComponent(icsContent)}`
    outlookUrl = outlookWebUrl(calInput)
  }

  const jsonLd = template === "event_confirmation" && hasDate
    ? JSON.stringify({
        "@context": "http://schema.org",
        "@type": "EventReservation",
        "reservationNumber": data.reservationNumber ?? data.eventSlug,
        "reservationStatus": "http://schema.org/ReservationConfirmed",
        "underName": {
          "@type": "Person",
          "name": userName || "Participant",
        },
        "reservationFor": {
          "@type": "Event",
          "name": eventTitle,
          "startDate": isoWithTz(data.eventStartAt!),
          ...(data.eventEndAt ? { "endDate": isoWithTz(data.eventEndAt) } : {}),
          ...(eventLocation ? { "location": { "@type": "Place", "name": eventLocation } } : {}),
          ...(eventUrl ? { "url": eventUrl } : {}),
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
    eventLocation,
    eventMeetingUrl,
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
