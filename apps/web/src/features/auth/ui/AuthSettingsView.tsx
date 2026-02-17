import { AccountSettingsCards, SecuritySettingsCards } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import AuthRedirectToSignIn from './AuthRedirectToSignIn'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import { authSettingsCardsClassNames } from './auth-ui.theme'
import type { AuthSettingsViewProps } from './auth-ui.types'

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
      <div className={className ?? 'space-y-10'}>
        <AuthSignedIn withProvider={false}>
          <div className="space-y-10">
            <section className="space-y-4">
              <header className="flex flex-col gap-2 border-b border-base-300/70 pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/50">
                    Profil
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">Informations du compte</h2>
                </div>
                <p className="max-w-xl text-sm text-base-content/70">
                  Mets a jour ton identite, ton email et tes informations publiques.
                </p>
              </header>

              <AccountSettingsCards
                classNames={authSettingsCardsClassNames}
                localization={authViewLocalization}
              />
            </section>

            <section className="space-y-4">
              <header className="flex flex-col gap-2 border-b border-base-300/70 pb-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/50">
                    Securite
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">Protection et sessions</h2>
                </div>
                <p className="max-w-xl text-sm text-base-content/70">
                  Gere mot de passe, sessions actives et options sensibles.
                </p>
              </header>

              <SecuritySettingsCards
                classNames={authSettingsCardsClassNames}
                localization={authViewLocalization}
              />
            </section>
          </div>
        </AuthSignedIn>

        <AuthSignedOut withProvider={false}>
          <div className="rounded-2xl border border-base-300/80 bg-base-100 p-5 text-sm text-base-content/70">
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
