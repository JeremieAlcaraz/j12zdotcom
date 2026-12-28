import { useEffect } from 'react'

import { SESSION_MISSING_ERROR } from './authCallbackError'
import { safeRedirectPath } from './safeRedirectPath'

const SESSION_CHECK_ATTEMPTS = 8
const SESSION_CHECK_DELAY_MS = 750

async function browserCanReadSession(): Promise<boolean> {
  const response = await fetch('/api/auth/get-session', { credentials: 'include', headers: { Accept: 'application/json' } })
  if (!response.ok) return false
  const session = await response.json().catch(() => null)
  return Boolean(session?.user && session?.session)
}

/** Attend que la session Google soit lisible, puis ouvre la page demandée. */
export default function AuthCallbackView({ redirectTo }: { redirectTo: string }) {
  useEffect(() => {
    let cancelled = false

    async function verifySessionThenRedirect() {
      const target = safeRedirectPath(redirectTo, '/auth/settings')

      for (let attempt = 1; attempt <= SESSION_CHECK_ATTEMPTS; attempt += 1) {
        const hasSession = await browserCanReadSession().catch(error => {
          console.warn('[auth] post-callback session check failed', { attempt, error })
          return false
        })
        if (cancelled) return
        if (hasSession) {
          window.location.replace(target)
          return
        }
        if (attempt < SESSION_CHECK_ATTEMPTS) await new Promise(resolve => window.setTimeout(resolve, SESSION_CHECK_DELAY_MS))
      }

      if (!cancelled) {
        window.location.replace(`/auth/callback?error=${SESSION_MISSING_ERROR}&redirectTo=${encodeURIComponent(target)}`)
      }
    }

    void verifySessionThenRedirect()
    return () => { cancelled = true }
  }, [redirectTo])

  return (
    <div className="auth-message" role="status">
      <span className="auth-spinner" aria-hidden="true" />
      <h2>Connexion en cours</h2>
      <p>Ça prend quelques secondes. Ton espace s’ouvre tout seul.</p>
    </div>
  )
}
