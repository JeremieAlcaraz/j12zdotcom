import { authLocalization } from '@daveyplate/better-auth-ui'
import { toast } from 'sonner'

import { authErrorMessages } from './auth-ui.errors'
import { accountSecurityLocalization, authPageLocalization, authViewLocalization } from './auth-ui.localization'

const englishTexts = new Set<string>(Object.values(authLocalization))
const frenchTexts = new Set(
  [authViewLocalization, authPageLocalization, accountSecurityLocalization]
    .flatMap((localization) => Object.values(localization))
    .filter((text) => !englishTexts.has(text)),
)

/** Une panne réseau ou serveur arrive sans code, avec le texte anglais du navigateur (« Failed to fetch »). */
export function toFrenchError(message?: string): string {
  return message && frenchTexts.has(message) ? message : authErrorMessages.REQUEST_FAILED
}

type AuthToast = { variant?: 'default' | 'success' | 'error' | 'info' | 'warning'; message?: string }

export function showAuthToast({ variant = 'default', message }: AuthToast) {
  if (variant === 'error') toast.error(toFrenchError(message))
  else if (variant === 'default') toast(message)
  else toast[variant](message)
}
