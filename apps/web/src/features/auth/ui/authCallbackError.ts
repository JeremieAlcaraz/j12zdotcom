type CallbackError = {
  lead: string
  help: string
  /** Seulement pour une erreur inconnue, à me donner si elle revient. */
  code?: string
}

/** Google a répondu, mais aucune session n'est arrivée dans le navigateur. */
export const SESSION_MISSING_ERROR = 'session_missing'

const EXPIRED: CallbackError = {
  lead: 'Ça arrive quand l’onglet Google est resté ouvert longtemps.',
  help: 'Relance Google, ou connecte-toi avec ton email. Ton compte est bien au chaud.',
}

const ERRORS: Record<string, CallbackError> = {
  please_restart_the_process: EXPIRED,
  state_mismatch: EXPIRED,
  invalid_code: EXPIRED,
  account_not_linked: {
    lead: 'Ce compte Google n’est pas encore relié à ton compte.',
    help: 'Essaie avec un autre compte Google, ou connecte-toi avec ton email.',
  },
  [SESSION_MISSING_ERROR]: {
    lead: 'Google a bien répondu, mais ton navigateur n’a pas gardé la connexion.',
    help: 'Relance Google, ou connecte-toi avec ton email. Ton compte est bien au chaud.',
  },
}

export function describeCallbackError(error: string | null): CallbackError | null {
  if (!error) return null
  const known = ERRORS[error.replaceAll(/[ -]/g, '_').toLowerCase()]
  return known ?? { lead: 'Google n’a pas pu terminer la connexion.', help: EXPIRED.help, code: error.slice(0, 80) }
}
