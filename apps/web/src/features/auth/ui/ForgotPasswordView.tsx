import { AuthView } from '@daveyplate/better-auth-ui'
import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { HydratedFieldset } from './HydratedFieldset'
import { authViewLocalization } from './auth-ui.localization'
import { authViewClassNames } from './auth-ui.theme'

export default function ForgotPasswordView() {
  return (
    <AuthUiErrorBoundary
      fallback={
        <AuthUiFallback
          title="Récupération indisponible"
          action={
            <a className="btn btn-primary btn-sm" href="/auth/signin">
              Retour à la connexion
            </a>
          }
        />
      }
    >
      <AuthProviderBridge>
        <HydratedFieldset>
          <AuthView
            className="mx-auto w-full max-w-[44rem]"
            classNames={authViewClassNames}
            localization={authViewLocalization}
            view="FORGOT_PASSWORD"
            redirectTo="/auth/signin"
          />
        </HydratedFieldset>
      </AuthProviderBridge>
    </AuthUiErrorBoundary>
  )
}
