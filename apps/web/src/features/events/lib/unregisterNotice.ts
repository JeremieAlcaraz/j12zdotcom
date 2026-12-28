/** Réponse de /api/events/:slug/join : le ticket utilisé, et s'il serait rendu maintenant (au moins 24 h avant le début). */
export type RegistrationTicketInfo = { ticket: 'paid' | 'free' | 'none' | 'unknown'; refundable: boolean; hasStarted: boolean }

export function getUnregisterNotice({ ticket, refundable, hasStarted }: RegistrationTicketInfo): string {
  if (ticket === 'none') return 'Tu n’as utilisé aucun ticket pour cette inscription.'
  if (ticket === 'free') return 'Ton Ticket Rose ne te sera pas rendu.'
  if (ticket === 'unknown') return 'Ton ticket ne te sera pas rendu.'
  if (refundable) return 'Ton Ticket Violet te sera rendu. Tu pourras l’utiliser pour un autre événement.'
  return hasStarted
    ? 'L’événement a déjà commencé : ton Ticket Violet ne te sera pas rendu.'
    : 'L’événement commence dans moins de 24 h : ton Ticket Violet ne te sera pas rendu.'
}

/** Annoncé dès l'inscription, seulement si un Ticket Violet a servi. */
export function getRefundRuleNotice({ ticket, refundable }: RegistrationTicketInfo): string | null {
  if (ticket !== 'paid') return null
  return refundable
    ? 'Ticket Violet rendu si tu te désinscris au moins 24 h avant.'
    : 'L’événement commence dans moins de 24 h : ton Ticket Violet ne sera pas rendu si tu te désinscris.'
}
