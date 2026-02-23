/**
 * Mailing — Factory getEmailProvider()
 *
 * Retourne le provider configuré via EMAIL_PROVIDER.
 * Valeurs supportées : maildev | ses | resend
 */

import type { EmailProvider } from "./types"

export async function getEmailProvider(): Promise<EmailProvider> {
  const provider = process.env.EMAIL_PROVIDER ?? "maildev"

  switch (provider) {
    case "maildev": {
      const { MaildevProvider } = await import("./providers/maildev")
      return new MaildevProvider()
    }
    case "ses": {
      const { SesProvider } = await import("./providers/ses")
      return new SesProvider()
    }
    case "resend": {
      const { ResendProvider } = await import("./providers/resend")
      return new ResendProvider()
    }
    default:
      throw new Error(
        `[email] Provider inconnu : "${provider}". Valeurs valides : maildev, ses, resend`
      )
  }
}
