import { AuthView } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import { authViewClassNames } from './auth-ui.theme'
import type { AuthEntryViewProps } from './auth-ui.types'

export default function AuthCallbackView({
  className,
  redirectTo = '/auth/settings',
  fallback,
  withProvider = true,
}: AuthEntryViewProps) {
  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Callback d'authentification indisponible"
            description="Le retour de connexion n'a pas pu etre traite correctement."
            action={
              <a className="btn btn-primary btn-sm" href="/auth/settings">
                Retour aux parametres
              </a>
            }
          />
        )
      }
    >
      <AuthView
        className={className ?? 'mx-auto w-full max-w-[44rem]'}
        classNames={authViewClassNames}
        localization={authViewLocalization}
        view="CALLBACK"
        redirectTo={redirectTo}
      />
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge redirectTo={redirectTo}>{content}</AuthProviderBridge>
}
