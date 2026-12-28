import { useEffect, useState, type ReactNode } from 'react'

import AuthProviderBridge from './AuthProviderBridge'
import AuthRedirectToSignIn from './AuthRedirectToSignIn'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import { accountSecurityLocalization } from './auth-ui.localization'

/** Contenu d'une page réservée au membre connecté. Les autres vont vers la connexion. */
export default function AccountPage({ children }: { children: ReactNode }) {
  // Le menu peut connaître le compte avant cette page : attendre garde le même HTML que le serveur
  const [isMounted, setIsMounted] = useState(false)
  useEffect(() => setIsMounted(true), [])
  if (!isMounted) return null

  return (
    <AuthUiErrorBoundary
      fallback={
        <p className="soft-wrap soft-section" role="alert">
          Cette page ne s’affiche pas pour le moment. Recharge-la, ou{' '}
          <a className="soft-link" href="/contact">écris-moi</a>.
        </p>
      }
    >
      <AuthProviderBridge localization={accountSecurityLocalization}>
        <AuthSignedIn withProvider={false}>{children}</AuthSignedIn>
        <AuthSignedOut withProvider={false}>
          <p className="soft-wrap soft-section" role="status">Je t’emmène vers la connexion…</p>
          <AuthRedirectToSignIn withProvider={false} />
        </AuthSignedOut>
      </AuthProviderBridge>
    </AuthUiErrorBoundary>
  )
}
