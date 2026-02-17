import { AuthView } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import { authViewClassNames } from './auth-ui.theme'
import type { AuthEntryViewProps } from './auth-ui.types'

const signUpAuthViewClassNames = {
  ...authViewClassNames,
  form: {
    ...authViewClassNames.form,
    providerButton:
      'btn h-11 w-auto grow justify-center rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
  },
} as const

export default function SignUpView({
  className,
  redirectTo = '/',
  fallback,
  withProvider = true,
}: AuthEntryViewProps) {
  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Inscription indisponible"
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signup">
                Recharger la page
              </a>
            }
          />
        )
      }
    >
      <AuthView
        className={className ?? 'mx-auto w-full max-w-[44rem]'}
        classNames={signUpAuthViewClassNames}
        localization={authViewLocalization}
        view="SIGN_UP"
        redirectTo={redirectTo}
        socialLayout="horizontal"
      />
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge redirectTo={redirectTo}>{content}</AuthProviderBridge>
}
