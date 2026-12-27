import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth-client'

const FAILED = 'L’envoi n’a pas marché. Réessaie dans un instant.'

export default function ForgotPasswordForm() {
  const [error, setError] = useState('')
  const [isSending, setIsSending] = useState(false)

  const sendLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const input = event.currentTarget.elements.namedItem('email') as HTMLInputElement
    if (!input.validity.valid) {
      setError(input.value ? 'Cet email semble invalide.' : 'Écris l’email de ton compte.')
      input.focus()
      return
    }

    setError('')
    setIsSending(true)
    const result = await authClient
      .requestPasswordReset({ email: input.value, redirectTo: '/auth/reset-password' })
      .catch(() => ({ error: true }))
    if (result.error) {
      setError(FAILED)
      setIsSending(false)
      return
    }
    window.location.href = '/auth/forgot-password?envoye'
  }

  const continueWithGoogle = async () => {
    setError('')
    const result = await authClient.signIn
      .social({
        provider: 'google',
        callbackURL: `${window.location.origin}/auth/callback?redirectTo=%2F`,
        scopes: ['openid', 'email', 'profile'],
      })
      .catch(() => ({ error: true }))
    if (result.error) setError('La connexion avec Google n’a pas marché. Réessaie dans un instant.')
  }

  return (
    <form className="auth-form password-form" method="post" noValidate onSubmit={(event) => void sendLink(event)}>
      <h2>Recevoir un lien</h2>
      <p className="soft-note">Écris l’email de ton compte. Tu pourras choisir un nouveau mot de passe.</p>
      <label className="auth-form__label" htmlFor="email">Email</label>
      <input
        id="email"
        name="email"
        type="email"
        className="soft-field"
        placeholder="toi@exemple.com"
        autoComplete="email"
        required
        aria-invalid={Boolean(error)}
        aria-describedby="email-erreur"
      />
      <p id="email-erreur" className="auth-form__error" role="alert">{error}</p>
      <button type="submit" className="soft-button" disabled={isSending}>{isSending ? 'Envoi…' : 'Envoyer le lien'}</button>
      <p className="auth-form__or">ou</p>
      <button type="button" className="soft-button soft-button--outline" onClick={() => void continueWithGoogle()}>Continuer avec Google</button>
      <p className="password-form__alt"><a className="soft-link" href="/auth/signin">Retour à la connexion</a></p>
    </form>
  )
}
