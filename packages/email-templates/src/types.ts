import type { EmailAttachment, EmailTemplateKey } from "@jeremie/mailing"

export type RenderedTransactionalEmail = {
  subject: string
  text: string
  html: string
  replyTo?: string
  attachments?: EmailAttachment[]
}

export type RenderTemplateEmailInput<TData = Record<string, unknown>> = {
  to: string
  template: EmailTemplateKey
  data: TData
}

export type ResetPasswordEmailData = {
  userName?: string | null
  resetUrl: string
}

export type DeleteAccountEmailData = {
  confirmUrl: string
  siteUrl?: string
}

export type OrderConfirmationEmailData = {
  productName?: string
  amountTotal?: number
  currency?: string
  stripeSessionId?: string
  downloadUrl?: string
  /** Achats qui ont leur propre mail. Les autres reçoivent un mail général. */
  purchase?: "ticket" | "ticket-without-account" | "coaching" | "template"
  /** Nombre de sessions de coaching achetées. */
  sessions?: number
  paidAt?: string
  siteUrl?: string
}

export type ContactNotificationEmailData = {
  firstname: string
  lastname: string
  email: string
  message: string
  submittedAt?: string
}

export type EventEmailData = {
  userName?: string | null
  eventSlug: string
  eventTitle?: string | null
  eventUrl?: string | null
  testimonialUrl?: string | null
  eventStartAt?: string | null
  eventEndAt?: string | null
  eventLocation?: string | null
  eventMeetingUrl?: string | null
  telegramEventsChannelUrl?: string | null
  reservationNumber?: string | null
  incidentTitle?: string | null
  incidentBody?: string | null
  incidentReason?: string | null
  fallbackUntil?: string | null
}

export type EditorialEventEmailBlock =
  | { type: "image"; variant?: "hero" | "content"; src: string; url: string; alt: string }
  | { type: "apology-card"; variant: "plain-left"; src: string; alt: string; title: string; text: string; detail: string; note?: string }
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "fine-print"; text: string }
  | { type: "resources"; items: Array<{ label: string; url: string }> }
  | { type: "cta"; label: string; url: string }
  | { type: "event-card"; title: string; meta: string; label: string; url: string; imageUrl: string; imageAlt: string }
  | { type: "signature"; lines: string[] }

export type EditorialEventEmailData = {
  subject: string
  preview: string
  blocks: EditorialEventEmailBlock[]
}

export type EditorialEventEmailRequest = {
  editorialId: string
  firstName?: string | null
}

export type EditorialCampaignEmailRequest = {
  campaignId: string
  firstName?: string | null
}

export type EventLifecycleTemplate =
  | "event_confirmation"
  | "event_reminder_d1"
  | "event_reminder_h1"
  | "event_post_event_h1"
