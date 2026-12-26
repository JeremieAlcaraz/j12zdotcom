import { AuthView } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { HydratedFieldset } from './HydratedFieldset'
import { authViewLocalization } from './auth-ui.localization'
import { authViewClassNames } from './auth-ui.theme'
import type { AuthEntryViewProps } from './auth-ui.types'

const signInAuthViewClassNames = {
  ...authViewClassNames,
  form: {
    ...authViewClassNames.form,
    providerButton:
      'btn h-11 w-auto grow justify-center rounded-xl border border-base-300 bg-base-100 text-base-content hover:bg-base-200',
  },
} as const

export default function SignInView({
  authViewClassNames,
  className,
  redirectTo = '/',
  fallback,
  withProvider = true,
}: AuthEntryViewProps) {
  const resolvedClassNames = {
    ...signInAuthViewClassNames,
    ...authViewClassNames,
    form: {
      ...signInAuthViewClassNames.form,
      ...authViewClassNames?.form,
    },
  } as const

  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Connexion indisponible"
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signin">
                Recharger la page
              </a>
            }
          />
        )
      }
    >
      <HydratedFieldset>
        <AuthView
          className={className ?? 'mx-auto w-full max-w-[44rem]'}
          classNames={resolvedClassNames}
          localization={authViewLocalization}
          view="SIGN_IN"
          redirectTo={redirectTo}
          socialLayout="horizontal"
        />
      </HydratedFieldset>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge redirectTo={redirectTo}>{content}</AuthProviderBridge>
}
