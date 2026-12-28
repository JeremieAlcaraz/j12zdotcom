const RETRY = 'Ça n’a pas marché. Réessaie dans un instant.'
const GOOGLE_FAILED = 'La connexion avec Google n’a pas marché. Réessaie dans un instant.'

/**
 * Erreurs renvoyées par Better Auth, par code. Les codes absents de better-auth-ui
 * (USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL, VALIDATION_ERROR…) s'affichent en anglais sans ces lignes.
 */
export const authErrorMessages = {
  REQUEST_FAILED: RETRY,

  // Ne jamais préciser lequel des deux est faux : ça révélerait qui a un compte.
  INVALID_EMAIL_OR_PASSWORD: 'Email ou mot de passe incorrect.',
  USER_ALREADY_EXISTS: 'Cet email a déjà un compte. Connecte-toi, ou choisis un autre email.',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Cet email a déjà un compte. Connecte-toi, ou choisis un autre email.',

  USER_NOT_FOUND: RETRY,
  ACCOUNT_NOT_FOUND: RETRY,
  CREDENTIAL_ACCOUNT_NOT_FOUND: RETRY,
  FAILED_TO_CREATE_USER: 'Ton compte n’a pas pu être créé. Réessaie dans un instant.',
  FAILED_TO_CREATE_SESSION: 'La connexion n’a pas marché. Réessaie dans un instant.',
  FAILED_TO_GET_SESSION: 'La connexion n’a pas marché. Réessaie dans un instant.',
  FAILED_TO_UPDATE_USER: RETRY,
  FAILED_TO_CREATE_VERIFICATION: RETRY,
  VALIDATION_ERROR: 'Vérifie ce que tu as écrit, puis réessaie.',
  MISSING_FIELD: 'Il manque une information. Vérifie, puis réessaie.',
  INVALID_TOKEN: 'Ce lien ne marche plus. Demandes-en un nouveau.',
  SESSION_EXPIRED: 'Ta session a expiré. Reconnecte-toi pour continuer.',

  PROVIDER_NOT_FOUND: GOOGLE_FAILED,
  ID_TOKEN_NOT_SUPPORTED: GOOGLE_FAILED,
  FAILED_TO_GET_USER_INFO: GOOGLE_FAILED,
  USER_EMAIL_NOT_FOUND: GOOGLE_FAILED,
  SOCIAL_ACCOUNT_ALREADY_LINKED: 'Ce compte Google est déjà relié à un autre compte.',
  LINKED_ACCOUNT_ALREADY_EXISTS: 'Ce compte Google est déjà relié à un autre compte.',
  FAILED_TO_UNLINK_LAST_ACCOUNT: 'C’est ta seule façon de te connecter. Ajoute un mot de passe avant de la retirer.',

  EMAIL_CAN_NOT_BE_UPDATED: 'Cet email ne peut pas être changé.',
  USER_ALREADY_HAS_PASSWORD: 'Ton compte a déjà un mot de passe. Écris-le pour continuer.',
}
