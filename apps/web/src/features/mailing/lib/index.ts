/**
 * Mailing provider factory
 *
 * Delegates provider selection to shared package @jeremie/mailing.
 */

import { createEmailProvider, type EmailProvider } from "@jeremie/mailing"

export async function getEmailProvider(): Promise<EmailProvider> {
  return createEmailProvider()
}
