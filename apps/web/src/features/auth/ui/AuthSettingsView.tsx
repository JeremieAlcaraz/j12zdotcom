import { AccountSettingsCards, SecuritySettingsCards } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import AuthRedirectToSignIn from './AuthRedirectToSignIn'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import type { AuthSettingsViewProps } from './auth-ui.types'

const securityCardClassNames = {
  card: {
    destructiveButton: 'btn btn-error btn-sm border-0 text-error-content hover:bg-error/90',
  },
} as const

export default function AuthSettingsView({
  className,
  fallback,
  withProvider = true,
}: AuthSettingsViewProps) {
  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Parametres indisponibles"
            description="Le panneau de gestion du compte n'a pas pu etre charge."
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signin">
                Revenir a la connexion
              </a>
            }
          />
        )
      }
    >
      <div className={className ?? 'mx-auto w-full max-w-3xl'}>
        <AuthSignedIn withProvider={false}>
          <div className="space-y-4">
            <AccountSettingsCards localization={authViewLocalization} />
            <SecuritySettingsCards
              classNames={securityCardClassNames}
              localization={authViewLocalization}
            />
          </div>
        </AuthSignedIn>

        <AuthSignedOut withProvider={false}>
          <div className="rounded-xl border border-base-300/80 bg-base-100 p-4 text-sm text-base-content/70">
            Redirection vers la page de connexion...
          </div>
          <AuthRedirectToSignIn withProvider={false} />
        </AuthSignedOut>
      </div>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
