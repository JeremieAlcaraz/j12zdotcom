import { authLocalization } from '@daveyplate/better-auth-ui'
import { BASE_ERROR_CODES } from 'better-auth'
import { describe, expect, it } from 'bun:test'

import { authPageLocalization } from './auth-ui.localization.ts'
import { toFrenchError } from './authToast.ts'

const english = new Set([...Object.values(BASE_ERROR_CODES), ...Object.values(authLocalization)])

describe('erreurs de connexion et d’inscription (#1334)', () => {
  it('ne dit pas si c’est l’email ou le mot de passe qui est faux', () => {
    expect(authPageLocalization.INVALID_EMAIL_OR_PASSWORD).toBe('Email ou mot de passe incorrect.')
  })

  it('garde un message déjà traduit', () => {
    const message = authPageLocalization.USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL
    expect(message).toContain('déjà un compte')
    expect(toFrenchError(message)).toBe(message)
  })

  it.each(Object.entries(BASE_ERROR_CODES))('affiche %s en français', (code, serverMessage) => {
    expect(english.has(toFrenchError(authPageLocalization[code] ?? serverMessage))).toBe(false)
  })

  it.each(['Failed to fetch', 'Load failed', 'Internal Server Error', '500', undefined])('remplace « %s »', (message) => {
    expect(toFrenchError(message)).toBe('Ça n’a pas marché. Réessaie dans un instant.')
  })
})
