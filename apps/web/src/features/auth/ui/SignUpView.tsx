import { AuthView } from '@daveyplate/better-auth-ui'
import { useState } from 'react'
import { authClient } from '@/lib/auth-client'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import WelcomeModal from './welcome/WelcomeModal'
import { authViewLocalization } from './auth-ui.localization'
import { authViewClassNames } from './auth-ui.theme'
import type { AuthEntryViewProps } from './auth-ui.types'
import type { WelcomeSettings } from './welcome/welcome-modal.types'

const isWelcomePreviewEnabled = () =>
  import.meta.env.DEV &&
  typeof window !== 'undefined' &&
  new URL(window.location.href).searchParams.get('welcomePreview') === '1'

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
  const [welcomePreviewMode, setWelcomePreviewMode] = useState(isWelcomePreviewEnabled)
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(isWelcomePreviewEnabled)
  const [afterWelcomeRedirectTo, setAfterWelcomeRedirectTo] = useState(redirectTo)

  const handleSignupNavigate = (href: string) => {
    setWelcomePreviewMode(false)
    setAfterWelcomeRedirectTo(href)
    setWelcomeModalOpen(true)
  }

  const handleWelcomeComplete = async ({ nickname }: WelcomeSettings) => {
    const trimmedNickname = nickname.trim()

    if (!welcomePreviewMode && trimmedNickname.length > 0) {
      const maybeUpdateUser = (authClient as unknown as {
        updateUser?: (data: { name: string }) => Promise<{ error?: unknown }>
      }).updateUser

      if (maybeUpdateUser) {
        const result = await maybeUpdateUser({ name: trimmedNickname })
        if (result?.error) throw new Error('welcome_name_update_failed')
      }
    }

    setWelcomeModalOpen(false)

    if (welcomePreviewMode) {
      setWelcomePreviewMode(false)
      return
    }

    window.location.href = afterWelcomeRedirectTo === '/' ? '/events' : afterWelcomeRedirectTo
  }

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
      <>
        <AuthView
          className={className ?? 'mx-auto w-full max-w-[44rem]'}
          classNames={signUpAuthViewClassNames}
          localization={authViewLocalization}
          view="SIGN_UP"
          redirectTo={redirectTo}
          socialLayout="horizontal"
        />
        <WelcomeModal isOpen={welcomeModalOpen} onComplete={handleWelcomeComplete} />
      </>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return (
    <AuthProviderBridge redirectTo={redirectTo} navigate={handleSignupNavigate}>
      {content}
    </AuthProviderBridge>
  )
}
