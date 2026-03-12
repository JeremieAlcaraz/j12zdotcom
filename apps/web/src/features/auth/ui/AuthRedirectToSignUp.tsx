import { RedirectToSignUp } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import type { AuthUiSharedProps } from './auth-ui.types'

export default function AuthRedirectToSignUp({
  fallback,
  withProvider = true,
}: AuthUiSharedProps) {
  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Redirection indisponible"
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signup">
                Aller a l'inscription
              </a>
            }
          />
        )
      }
    >
      <RedirectToSignUp />
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
