import { Text } from "@react-email/components"
import * as React from "react"
import { BaseEmail } from "../layout/BaseEmail"
import { renderReactEmail } from "../render"
import type { ContactNotificationEmailData, RenderedTransactionalEmail } from "../types"

const SINGLE_ADDRESS = /^[^\s@<>"(),:;\\[\]]+@[a-z0-9.-]+\.[a-z0-9-]{2,}$/i

export function ContactNotificationEmail({ firstname, lastname, email, message, submittedAt }: ContactNotificationEmailData) {
  const fullName = [firstname, lastname].filter(Boolean).join(" ").trim() || "Contact inconnu"
  const formattedDate = formatSubmittedAt(submittedAt)

  return (
    <BaseEmail preview={`Nouveau message de ${fullName}`} footerReason="Notification interne envoyée suite au formulaire de contact jeremiealcaraz.com.">
      <Text style={styles.kicker}>🌸🐈💌 Nouveau message contact</Text>
      <Text style={styles.title}>Ding Ding Jeremie, c&apos;est le cha-cteur</Text>
      <Text style={styles.body}>Une personne vient d&apos;envoyer un message depuis le formulaire de contact du site.</Text>

      <Text style={styles.label}>Prénom</Text>
      <Text style={styles.value}>{firstname}</Text>

      <Text style={styles.label}>Nom</Text>
      <Text style={styles.value}>{lastname}</Text>

      <Text style={styles.label}>E-mail</Text>
      <Text style={styles.value}>{email}</Text>

      <Text style={styles.label}>Message</Text>
      <Text style={styles.message}>{message}</Text>

      <Text style={styles.muted}>Reçu le {formattedDate}</Text>
    </BaseEmail>
  )
}

export async function renderContactNotificationEmail(data: ContactNotificationEmailData): Promise<RenderedTransactionalEmail> {
  const { html, text } = await renderReactEmail(<ContactNotificationEmail {...data} />)
  return {
    subject: "Ding Ding Jeremie, c'est le cha-cteur 🌸🐈💌",
    html,
    text,
    // Adresse saisie par un visiteur : une seule adresse simple, sinon l'adresse par défaut.
    replyTo: SINGLE_ADDRESS.test(data.email) ? data.email : undefined,
    attachments: [],
  }
}

function formatSubmittedAt(value?: string): string {
  const date = value ? new Date(value) : new Date()
  if (Number.isNaN(date.getTime())) return "date inconnue"

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Paris",
  }).format(date)
}

const styles = {
  kicker: { color: "#9333ea", fontSize: "13px", fontWeight: "700", letterSpacing: "0.05em", margin: "0 0 10px", textTransform: "uppercase" as const },
  title: { color: "#111827", fontSize: "24px", fontWeight: "800", lineHeight: "1.25", margin: "0 0 18px" },
  body: { color: "#374151", fontSize: "16px", lineHeight: "1.6", margin: "0 0 24px" },
  label: { color: "#6b7280", fontSize: "12px", fontWeight: "700", letterSpacing: "0.04em", margin: "18px 0 4px", textTransform: "uppercase" as const },
  value: { color: "#111827", fontSize: "16px", lineHeight: "1.5", margin: "0" },
  message: { backgroundColor: "#f9fafb", border: "1px solid #f3f4f6", borderRadius: "12px", color: "#111827", fontSize: "15px", lineHeight: "1.7", margin: "0", padding: "16px", whiteSpace: "pre-wrap" as const },
  muted: { color: "#9ca3af", fontSize: "13px", lineHeight: "1.6", margin: "24px 0 0" },
}
