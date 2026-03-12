/**
 * Resend Provider — Email de production via API Resend
 * Pas de SDK, simple fetch sur l'API HTTP.
 */

import type { EmailProvider, SendEmailPayload } from "../types"

export class ResendProvider implements EmailProvider {
  private apiKey = process.env.RESEND_API_KEY ?? ""
  private from = process.env.EMAIL_FROM ?? ""

  async send(payload: SendEmailPayload): Promise<void> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: this.from,
        to: [payload.to],
        subject: payload.subject,
        text: payload.text,
        html: payload.html,
      }),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`[email/resend] Échec envoi (${response.status}): ${error}`)
    }

    console.log(`[email/resend] ✅ Envoyé à ${payload.to} — "${payload.subject}"`)
  }
}
