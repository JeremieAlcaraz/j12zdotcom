import { Button, Section, Text } from "@react-email/components"
import * as React from "react"
import { EventEmailLayout } from "../layout/EventEmailLayout"
import type { EventLifecycleTemplate } from "../types"
import type { EventRenderContext } from "./event-rendering"

export type EventLifecycleDefinition = {
  template: EventLifecycleTemplate
  subject: (eventTitle: string) => string
  preview: (eventTitle: string) => string
  introText: (eventTitle: string) => string
  introNode: (eventTitle: string) => React.ReactNode
  closing: string
  includeTestimonialCta: boolean
  includeEventDetails: boolean
  includeCalendarActions: boolean
}

export const lifecycleDefinitions: Record<EventLifecycleTemplate, EventLifecycleDefinition> = {
  event_confirmation: {
    template: "event_confirmation",
    subject: eventTitle => `Confirmation d'inscription — ${eventTitle}`,
    preview: eventTitle => `Votre inscription à ${eventTitle} est confirmée`,
    introText: eventTitle => `Votre inscription à l'événement "${eventTitle}" est bien confirmée ✅`,
    introNode: eventTitle => <>Votre inscription à l'événement <strong>{eventTitle}</strong> est bien confirmée ✅</>,
    closing: "À très vite,",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
  },
  event_reminder_d1: {
    template: "event_reminder_d1",
    subject: eventTitle => `Rappel J-1 — ${eventTitle}`,
    preview: eventTitle => `Rappel J-1 — ${eventTitle}`,
    introText: eventTitle => `Petit rappel : l'événement "${eventTitle}" a lieu demain 📌`,
    introNode: eventTitle => <>Petit rappel : l'événement <strong>{eventTitle}</strong> a lieu demain 📌</>,
    closing: "On se retrouve demain !",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
  },
  event_reminder_h1: {
    template: "event_reminder_h1",
    subject: eventTitle => `Rappel H-1 — ${eventTitle}`,
    preview: eventTitle => `Rappel H-1 — ${eventTitle}`,
    introText: eventTitle => `Rappel : l'événement "${eventTitle}" commence dans 1 heure ⏰`,
    introNode: eventTitle => <>Rappel : l'événement <strong>{eventTitle}</strong> commence dans 1 heure ⏰</>,
    closing: "À tout de suite !",
    includeTestimonialCta: false,
    includeEventDetails: true,
    includeCalendarActions: true,
  },
  event_post_event_h1: {
    template: "event_post_event_h1",
    subject: eventTitle => `Merci pour votre participation — ${eventTitle}`,
    preview: eventTitle => `Merci pour votre participation — ${eventTitle}`,
    introText: eventTitle => `Merci d'avoir participé à "${eventTitle}" 🙏`,
    introNode: eventTitle => <>Merci d'avoir participé à <strong>{eventTitle}</strong> 🙏</>,
    closing: "À très vite pour le prochain événement !",
    includeTestimonialCta: true,
    includeEventDetails: false,
    includeCalendarActions: false,
  },
}

export function EventLifecycleEmail({ definition, context }: { definition: EventLifecycleDefinition; context: EventRenderContext }) {
  return (
    <EventEmailLayout preview={definition.preview(context.eventTitle)} jsonLd={context.jsonLd}>
      <Text style={styles.body}>{context.greeting}</Text>
      <Text style={styles.body}>{definition.introNode(context.eventTitle)}</Text>

      {definition.includeEventDetails ? (
        <Section style={styles.detailsCard}>
          <Text style={context.eventDate ? styles.detail : styles.mutedDetail}>📆 Date : {context.eventDate ?? "à confirmer"}</Text>
          {context.eventLocation ? <Text style={styles.detail}>📍 Lieu : {context.eventLocation}</Text> : null}
          {context.eventMeetingUrl ? <Text style={styles.detail}>📹 Visio : <a href={context.eventMeetingUrl} style={styles.link}>Rejoindre Google Meet</a></Text> : null}
          {context.eventUrl ? <Text style={styles.detail}>🔗 Lien : <a href={context.eventUrl} style={styles.link}>{context.eventUrl}</a></Text> : null}
        </Section>
      ) : null}

      {definition.includeCalendarActions ? <CalendarActions gcalUrl={context.gcalUrl} outlookUrl={context.outlookUrl} hasIcs={Boolean(context.icsContent)} /> : null}

      {definition.includeTestimonialCta && context.testimonialUrl ? (
        <Section style={styles.ctaSection}>
          <Button href={context.testimonialUrl} style={styles.secondaryButton}>Partager mon témoignage (+30 💜) →</Button>
        </Section>
      ) : null}

      <Text style={styles.signature}>{definition.closing}<br /><strong>Jérémie</strong></Text>
    </EventEmailLayout>
  )
}

function CalendarActions({ gcalUrl, outlookUrl, hasIcs }: { gcalUrl: string | null; outlookUrl: string | null; hasIcs: boolean }) {
  if (!gcalUrl && !outlookUrl && !hasIcs) return <Text style={styles.muted}>📅 Les détails de date et lieu seront bientôt disponibles.</Text>

  return (
    <Section style={styles.calendarCard}>
      <Text style={styles.calendarTitle}>📅 Ajouter au calendrier</Text>
      {gcalUrl ? <Button href={gcalUrl} style={styles.calendarButton}>Google Calendar</Button> : null}
      {hasIcs ? <Text style={styles.appleCalendarButton}>Apple Calendar</Text> : null}
      {outlookUrl ? <Button href={outlookUrl} style={styles.calendarButton}>Outlook</Button> : null}
      {hasIcs ? <Text style={styles.appleCalendarHint}>Ouvrez la pièce jointe pour l’ajouter à Apple Calendar.</Text> : null}
    </Section>
  )
}

const styles = {
  body: { color: "#111827", fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" },
  detailsCard: { margin: "20px 0", padding: "16px", backgroundColor: "#fafafa", borderLeft: "3px solid #4f3fd4", borderRadius: "6px" },
  detail: { color: "#111827", fontSize: "14px", lineHeight: "1.5", margin: "4px 0" },
  mutedDetail: { color: "#888888", fontSize: "14px", lineHeight: "1.5", margin: "4px 0" },
  link: { color: "#4f3fd4", fontWeight: "600", textDecoration: "none" },
  calendarCard: { margin: "24px 0", padding: "16px", backgroundColor: "#f7f5ff", borderRadius: "10px" },
  calendarTitle: { margin: "0 0 12px", fontWeight: "600", color: "#4f3fd4", fontSize: "14px" },
  calendarButton: { display: "inline-block", padding: "8px 16px", backgroundColor: "#ffffff", border: "1.5px solid #4f3fd4", borderRadius: "6px", color: "#4f3fd4", textDecoration: "none", fontSize: "13px", fontWeight: "600", margin: "0 8px 8px 0" },
  appleCalendarButton: { display: "inline-block", padding: "8px 16px", backgroundColor: "#ffffff", border: "1.5px solid #4f3fd4", borderRadius: "6px", color: "#4f3fd4", textDecoration: "none", fontSize: "13px", fontWeight: "600", margin: "0 8px 8px 0" },
  appleCalendarHint: { color: "#555555", fontSize: "12px", margin: "4px 0 0" },
  ctaSection: { margin: "24px 0" },
  secondaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#ffffff", color: "#4f3fd4", border: "1.5px solid #4f3fd4", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px" },
  muted: { color: "#888888", fontSize: "13px", margin: "16px 0" },
  signature: { color: "#111827", fontSize: "15px", lineHeight: "1.6", margin: "24px 0 0" },
}
