import { Button, Text } from "@react-email/components"
import * as React from "react"
import { BaseEmail } from "../layout/BaseEmail"
import { renderReactEmail } from "../render"
import type { RenderedTransactionalEmail, ResetPasswordEmailData } from "../types"

export function ResetPasswordEmail({ userName, resetUrl }: ResetPasswordEmailData) {
  const greeting = userName?.trim() ? `Bonjour ${userName.trim()},` : "Bonjour,"

  return (
    <BaseEmail preview="Configuration de votre mot de passe" footerReason="Vous recevez cet email car une configuration de mot de passe a été demandée.">
      <Text style={styles.body}>{greeting}</Text>
      <Text style={styles.body}>Vous avez demandé à configurer ou mettre à jour le mot de passe de votre compte.</Text>
      <Button href={resetUrl} style={styles.button}>Choisir mon mot de passe →</Button>
      <Text style={styles.muted}>Ce lien est valable 1 heure. Si vous n'avez pas fait cette demande, ignorez cet email.</Text>
      <Text style={styles.signature}>Jérémie</Text>
    </BaseEmail>
  )
}

export async function renderResetPasswordEmail(data: ResetPasswordEmailData): Promise<RenderedTransactionalEmail> {
  const { html, text } = await renderReactEmail(<ResetPasswordEmail {...data} />)
  return { subject: "Configuration de votre mot de passe", html, text, attachments: [] }
}

const styles = {
  body: { color: "#111827", fontSize: "16px", lineHeight: "1.6", margin: "0 0 16px" },
  button: { display: "inline-block", padding: "12px 24px", backgroundColor: "#4f3fd4", color: "#ffffff", borderRadius: "8px", textDecoration: "none", fontWeight: "600", fontSize: "15px", margin: "8px 0 20px" },
  muted: { color: "#888888", fontSize: "13px", lineHeight: "1.6", margin: "0 0 24px" },
  signature: { color: "#111827", fontSize: "15px", fontWeight: "700", margin: "24px 0 0" },
}
