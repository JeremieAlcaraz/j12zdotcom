import { Button, Section, Text } from "@react-email/components"
import * as React from "react"
import { EventEmailLayout } from "../layout/EventEmailLayout"
import { renderReactEmail } from "../render"
import type { EventEmailData, RenderedTransactionalEmail } from "../types"
import { formatEventDate } from "./event-rendering"

function escapeText(input: string): string {
  return input
}

export function EventMeetingFallbackEmail({
  greeting,
  incidentBody,
  eventMeetingUrl,
  eventUrl,
}: {
  greeting: string
  incidentBody: string
  eventMeetingUrl: string | null
  eventUrl: string
}) {
  return (
    <EventEmailLayout preview="Nouveau lien visio pour votre événement">
      <Text style={styles.body}>{greeting}</Text>
      <Section style={styles.warningCard}>
        <Text style={styles.warningTitle}>⚠️ Information importante</Text>
        <Text style={styles.preWrap}>{incidentBody}</Text>
      </Section>
      {eventMeetingUrl ? <Button href={eventMeetingUrl} style={styles.primaryButton}>Rejoindre la visio →</Button> : null}
      {eventUrl ? <Text style={styles.body}>🔗 Page événement : <a href={eventUrl} style={styles.link}>{eventUrl}</a></Text> : null}
      <Text style={styles.signature}>À tout de suite,<br /><strong>L'équipe j12z</strong></Text>
    </EventEmailLayout>
  )
}

export async function renderEventMeetingFallbackEmail({ to: _to, data }: { to: string; data: EventEmailData }): Promise<RenderedTransactionalEmail> {
  const eventTitle = data.eventTitle?.trim() || data.eventSlug
  const userName = data.userName?.trim() || ""
  const greeting = userName ? `Bonjour ${userName},` : "Bonjour,"
  const eventDate = formatEventDate(data.eventStartAt)
  const eventUrl = data.eventUrl?.trim() || ""
  const eventLocation = data.eventLocation?.trim() || ""
  const eventMeetingUrl = data.eventMeetingUrl?.trim() || null
  const fallbackUntil = formatEventDate(data.fallbackUntil)
  const subject = data.incidentTitle?.trim() || `⚠️ Nouveau lien visio — ${eventTitle}`
  const incidentBody = data.incidentBody?.trim() || [
    `Suite à un incident technique, le lien visio de l'événement \"${eventTitle}\" a été mis à jour.`,
    eventDate ? `Date : ${eventDate}` : null,
    eventLocation ? `Lieu : ${eventLocation}` : null,
    data.incidentReason?.trim() ? `Motif : ${data.incidentReason?.trim()}` : null,
    fallbackUntil ? `Fallback actif jusqu'au : ${fallbackUntil}` : null,
    eventMeetingUrl ? `Nouveau lien : ${eventMeetingUrl}` : null,
    eventUrl ? `Page événement : ${eventUrl}` : null,
    "Merci d'utiliser uniquement ce nouveau lien pour rejoindre la session.",
  ].filter(Boolean).join("\n")

  const { html, text } = await renderReactEmail(
    <EventMeetingFallbackEmail
      greeting={greeting}
      incidentBody={escapeText(incidentBody)}
      eventMeetingUrl={eventMeetingUrl}
      eventUrl={eventUrl}
    />
  )

  return { subject, html, text, attachments: [] }
}

const styles = {
  body: { color: "#111827", fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" },
  warningCard: { margin: "20px 0", padding: "16px", backgroundColor: "#fff7ed", borderLeft: "3px solid #f97316", borderRadius: "6px" },
  warningTitle: { margin: "0 0 12px", fontWeight: "700", color: "#9a3412", fontSize: "14px" },
  preWrap: { margin: "0", whiteSpace: "pre-wrap" as const, color: "#111827", fontSize: "14px", lineHeight: "1.6" },
  primaryButton: { display: "inline-block", padding: "12px 24px", backgroundColor: "#4f3fd4", color: "#ffffff", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px", margin: "4px 0 20px" },
  link: { color: "#4f3fd4", fontWeight: "600", textDecoration: "none" },
  signature: { color: "#111827", fontSize: "15px", lineHeight: "1.6", margin: "24px 0 0" },
}
