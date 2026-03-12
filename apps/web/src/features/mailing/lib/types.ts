/**
 * Mailing — Types & Interfaces
 */

export interface SendEmailPayload {
  to: string
  subject: string
  text: string
  html?: string
}

/**
 * Contrat unique que tous les providers email doivent respecter.
 * Changer de provider = changer EMAIL_PROVIDER dans .env. Rien d'autre.
 */
export interface EmailProvider {
  send(payload: SendEmailPayload): Promise<void>
}
