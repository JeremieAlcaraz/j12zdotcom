import { useCallback, useEffect, useRef, useState } from 'react'

import { authClient } from '@/lib/auth-client'
import { safeRedirectPath } from './safeRedirectPath'

/** Déconnecte en arrivant sur la page, puis suit ?redirect= ou affiche l'au revoir. */
export default function SignOutView({ redirectTo }: { redirectTo?: string }) {
  const [status, setStatus] = useState<'loading' | 'done' | 'error'>('loading')
  const hasStarted = useRef(false)

  const signOut = useCallback(async () => {
    setStatus('loading')
    const result = await authClient.signOut().catch(() => null)
    if (!result || result.error) {
      setStatus('error')
      return
    }
    if (redirectTo) window.location.replace(safeRedirectPath(redirectTo, '/'))
    else setStatus('done')
  }, [redirectTo])

  useEffect(() => {
    if (hasStarted.current) return
    hasStarted.current = true
    void signOut()
  }, [signOut])

  if (status === 'loading') {
    return (
      <div className="auth-message" role="status">
        <span className="auth-spinner" aria-hidden="true" />
        <h2>Je te déconnecte</h2>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="auth-message" role="alert">
        <h2>Tu es encore connecté·e</h2>
        <p>La déconnexion n’a pas marché. Réessaie dans un instant.</p>
        <button type="button" className="soft-button" onClick={() => void signOut()}>Réessayer</button>
      </div>
    )
  }

  return (
    <div className="auth-message" role="status">
      <h2>Te voilà déconnecté·e</h2>
      <p>Tes tickets et tes ateliers t’attendent ici.</p>
      <a className="soft-button" href="/">Retour à l’accueil</a>
      <a className="soft-link" href="/auth/signin">Me reconnecter</a>
    </div>
  )
}
