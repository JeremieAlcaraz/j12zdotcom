import { AuthView } from '@daveyplate/better-auth-ui'
import { useEffect, useState } from 'react'
import { authClient } from '@/lib/auth-client'

import { AuthPageHeading } from './AuthPageHeading'
import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { HydratedFieldset } from './HydratedFieldset'
import WelcomeModal from './welcome/WelcomeModal'
import { authPageLocalization, authViewLocalization } from './auth-ui.localization'
import { authPageClassNames, authViewClassNames } from './auth-ui.theme'
import { resolveAuthAvatarUrl } from './avatar.utils'
import type { AuthEntryViewProps } from './auth-ui.types'
import type { WelcomeEventContext, WelcomeSettings } from './welcome/welcome-modal.types'

const isWelcomePreviewEnabled = () => {
  if (typeof window === 'undefined') return false

  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  return (import.meta.env.DEV || isLocalHost) && new URL(window.location.href).searchParams.get('welcomePreview') === '1'
}

const defaultWelcomeAvatarUrl = resolveAuthAvatarUrl({ id: 'welcome-preview', name: 'Ami doux' })

const readWelcomeEventContext = (redirectTo: string): WelcomeEventContext | null => {
  if (typeof window === 'undefined') return null

  const params = new URL(window.location.href).searchParams
  if (params.get('welcomeIntent') !== 'eventParticipation') return null

  const slug = params.get('eventSlug')?.trim()
  if (!slug) return null

  return {
    slug,
    title: params.get('eventTitle')?.trim() || 'Cet événement',
    dateLabel: params.get('eventDate')?.trim() || undefined,
    image: params.get('eventImage')?.trim() || undefined,
    format: params.get('eventFormat')?.trim() || undefined,
    returnTo: redirectTo || `/events/${slug}`,
  }
}

const appendEventJoinState = (href: string, state: string) => {
  if (typeof window === 'undefined') return href

  const url = new URL(href, window.location.origin)
  url.searchParams.set('welcomeEventJoin', state)
  return `${url.pathname}${url.search}${url.hash}`
}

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
  pageHeading = false,
}: AuthEntryViewProps) {
  const [welcomePreviewMode, setWelcomePreviewMode] = useState(isWelcomePreviewEnabled)
  const [welcomeModalOpen, setWelcomeModalOpen] = useState(isWelcomePreviewEnabled)
  const [afterWelcomeRedirectTo, setAfterWelcomeRedirectTo] = useState(redirectTo)
  const [welcomeAvatarUrl, setWelcomeAvatarUrl] = useState(defaultWelcomeAvatarUrl)
  const [welcomeEventContext, setWelcomeEventContext] = useState<WelcomeEventContext | null>(() =>
    readWelcomeEventContext(redirectTo),
  )

  const refreshWelcomeAvatar = async () => {
    try {
      const sessionResult = await authClient.getSession()
      const payload =
        sessionResult && typeof sessionResult === 'object' && 'data' in sessionResult
          ? (sessionResult as { data?: { user?: Record<string, unknown> } }).data
          : (sessionResult as { user?: Record<string, unknown> } | null)

      setWelcomeAvatarUrl(resolveAuthAvatarUrl(payload?.user ?? { id: 'welcome-preview', name: 'Ami doux' }))
    } catch {
      setWelcomeAvatarUrl(defaultWelcomeAvatarUrl)
    }
  }

  useEffect(() => {
    if (!isWelcomePreviewEnabled()) return

    setWelcomePreviewMode(true)
    setWelcomeModalOpen(true)
    setWelcomeEventContext(readWelcomeEventContext(redirectTo))
  }, [redirectTo])

  const handleSignupNavigate = (href: string) => {
    setWelcomePreviewMode(false)
    setAfterWelcomeRedirectTo(href)
    setWelcomeEventContext(readWelcomeEventContext(href))
    setWelcomeModalOpen(true)
    void refreshWelcomeAvatar()
  }

  const handleWelcomeComplete = async ({ nickname, avatarImage, eventParticipationDecision }: WelcomeSettings) => {
    const trimmedNickname = nickname.trim()

    if (!welcomePreviewMode && (trimmedNickname.length > 0 || avatarImage)) {
      const maybeUpdateUser = (authClient as unknown as {
        updateUser?: (data: { name?: string; image?: string }) => Promise<{ error?: unknown }>
      }).updateUser

      if (maybeUpdateUser) {
        const updatePayload: { name?: string; image?: string } = {}
        if (trimmedNickname.length > 0) updatePayload.name = trimmedNickname
        if (avatarImage) updatePayload.image = avatarImage

        const result = await maybeUpdateUser(updatePayload)
        if (result?.error) throw new Error('welcome_profile_update_failed')
      }
    }

    setWelcomeModalOpen(false)

    if (welcomePreviewMode) {
      setWelcomePreviewMode(false)
      return
    }

    if (welcomeEventContext) {
      if (eventParticipationDecision === 'confirm') {
        try {
          const res = await fetch(`/api/events/${welcomeEventContext.slug}/join`, {
            method: 'POST',
            credentials: 'include',
          })

          if (res.status === 201) {
            window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'registered')
            return
          }

          if (res.status === 409) {
            window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'already_registered')
            return
          }

          if (res.status === 402) {
            window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'ticket_unavailable')
            return
          }

          if (res.status === 410) {
            window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'event_ended')
            return
          }

          if (res.status === 404) {
            window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'event_unavailable')
            return
          }
        } catch {
          window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'error')
          return
        }

        window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'error')
        return
      }

      window.location.href = appendEventJoinState(welcomeEventContext.returnTo, 'declined')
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
        <HydratedFieldset>
          <AuthView
            className={className ?? (pageHeading ? undefined : 'mx-auto w-full max-w-[44rem]')}
            classNames={pageHeading ? authPageClassNames : signUpAuthViewClassNames}
            localization={pageHeading ? authPageLocalization : authViewLocalization}
            view="SIGN_UP"
            cardHeader={
              pageHeading ? (
                <AuthPageHeading title={authPageLocalization.SIGN_UP} />
              ) : undefined
            }
            redirectTo={redirectTo}
            socialLayout={pageHeading ? 'vertical' : 'horizontal'}
          />
        </HydratedFieldset>
        <WelcomeModal
          isOpen={welcomeModalOpen}
          initialAvatarUrl={welcomeAvatarUrl}
          eventContext={welcomeEventContext}
          onComplete={handleWelcomeComplete}
        />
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
