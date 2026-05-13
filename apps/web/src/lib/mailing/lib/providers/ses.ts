/**
 * AWS SES Provider — Email de production via Amazon SES
 */

import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses"
import type { EmailProvider, SendEmailPayload } from "../types"

export class SesProvider implements EmailProvider {
  private client = new SESClient({
    region: process.env.AWS_REGION ?? "eu-west-3",
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
    },
  })

  private from = process.env.SES_FROM_EMAIL ?? process.env.EMAIL_FROM ?? ""

  async send(payload: SendEmailPayload): Promise<void> {
    const command = new SendEmailCommand({
      Source: this.from,
      Destination: {
        ToAddresses: [payload.to],
      },
      Message: {
        Subject: {
          Data: payload.subject,
          Charset: "UTF-8",
        },
        Body: {
          Html: payload.html ? { Data: payload.html, Charset: "UTF-8" } : undefined,
          Text: {
            Data: payload.text,
            Charset: "UTF-8",
          },
        },
      },
    })

    await this.client.send(command)
    console.log(`[email/ses] ✅ Envoyé à ${payload.to} — "${payload.subject}"`)
  }
}
