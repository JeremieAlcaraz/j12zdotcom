import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

const MIN_LENGTH = 8
const TOO_SHORT = `Il faut au moins ${MIN_LENGTH} caractères.`

const ERRORS: Record<string, string> = {
  PASSWORD_TOO_SHORT: TOO_SHORT,
  PASSWORD_TOO_LONG: 'Ce mot de passe est trop long.',
}

export default function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [isVisible, setIsVisible] = useState(false)

  const savePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('password') as HTMLInputElement
    if (input.value.length < MIN_LENGTH) {
      setError(TOO_SHORT)
      input.focus()
      return
    }

    setError('')
    setIsSaving(true)
    const result = await authClient
      .resetPassword({ newPassword: input.value, token })
      .catch(() => ({ error: { code: '' } }))
    if (!result.error) {
      window.location.replace('/auth/reset-password?change')
      return
    }

    const code = result.error.code ?? ''
    if (code === 'INVALID_TOKEN') {
      window.location.replace('/auth/reset-password?error=INVALID_TOKEN')
      return
    }
    setError(ERRORS[code] ?? 'L’enregistrement n’a pas marché. Réessaie dans un instant.')
    setIsSaving(false)
  }

  return (
    <form className="auth-form password-form" method="post" noValidate onSubmit={(event) => void savePassword(event)}>
      <h2>Nouveau mot de passe</h2>
      <label className="auth-form__label" htmlFor="password">Mot de passe</label>
      <div className="password-form__secret">
        <input
          id="password"
          name="password"
          type={isVisible ? 'text' : 'password'}
          className="soft-field"
          placeholder="Ton nouveau mot de passe"
          autoComplete="new-password"
          required
          aria-invalid={Boolean(error)}
          aria-describedby="password-aide password-erreur"
        />
        <button type="button" className="soft-link" aria-label={`${isVisible ? 'Masquer' : 'Afficher'} le mot de passe`} onClick={() => setIsVisible(!isVisible)}>
          {isVisible ? 'Masquer' : 'Afficher'}
        </button>
      </div>
      <p id="password-aide" className="password-form__hint">{MIN_LENGTH} caractères minimum</p>
      <p id="password-erreur" className="auth-form__error" role="alert">{error}</p>
      <button type="submit" className="soft-button" disabled={isSaving}>{isSaving ? 'Enregistrement…' : 'Enregistrer'}</button>
    </form>
  )
}
