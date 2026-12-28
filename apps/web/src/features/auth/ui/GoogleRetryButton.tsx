import { useState } from 'react'

import { authClient } from '@/lib/auth-client'
import { safeRedirectPath } from './safeRedirectPath'

/** Relance la connexion Google, avec le même retour que les pages de connexion. */
export default function GoogleRetryButton({ redirectTo }: { redirectTo: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle')

  const retry = async () => {
    setStatus('loading')
    const target = safeRedirectPath(redirectTo, '/auth/settings')
    const result = await authClient.signIn
      .social({
        provider: 'google',
        callbackURL: `${window.location.origin}/auth/callback?redirectTo=${encodeURIComponent(target)}`,
        scopes: ['openid', 'email', 'profile'],
      })
      .catch(() => null)
    if (!result || result.error) setStatus('error')
  }

  return (
    <>
      <button type="button" className="soft-button" disabled={status === 'loading'} onClick={() => void retry()}>
        Réessayer avec Google
      </button>
      {status === 'error' && <p className="auth-form__error" role="alert">Google ne répond pas pour le moment. Utilise ton email.</p>}
    </>
  )
}
