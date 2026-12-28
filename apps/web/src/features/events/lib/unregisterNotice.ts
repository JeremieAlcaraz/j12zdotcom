/** Réponse de GET /api/events/:slug/join : le ticket utilisé, et s'il serait rendu maintenant. */
export type RegistrationTicketInfo = { ticket: 'paid' | 'free' | 'none' | 'unknown'; refundable: boolean }

export function getUnregisterNotice({ ticket, refundable }: RegistrationTicketInfo): string {
  if (ticket === 'none') return 'Tu n’as utilisé aucun ticket pour cette inscription.'
  if (ticket === 'free') return 'Ton Ticket Rose ne te sera pas rendu.'
  if (ticket === 'unknown') return 'Ton ticket ne te sera pas rendu.'
  return refundable
    ? 'Ton Ticket Violet te sera rendu. Tu pourras l’utiliser pour un autre événement.'
    : 'L’événement a déjà commencé : ton Ticket Violet ne te sera pas rendu.'
}
