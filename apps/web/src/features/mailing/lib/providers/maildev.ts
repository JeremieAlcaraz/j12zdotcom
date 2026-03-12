/**
 * Maildev Provider — SMTP local pour le développement
 */

import nodemailer from "nodemailer"
import type { EmailProvider, SendEmailPayload } from "../types"

export class MaildevProvider implements EmailProvider {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "localhost",
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: false,
    ignoreTLS: true,
  })

  async send(payload: SendEmailPayload): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.EMAIL_FROM ?? "shop@localhost",
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    })

    console.log(`[email/maildev] ✅ Envoyé à ${payload.to} — "${payload.subject}"`)
  }
}
