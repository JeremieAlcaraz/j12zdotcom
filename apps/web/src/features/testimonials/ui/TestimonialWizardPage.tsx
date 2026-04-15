/**
 * TestimonialWizardPage — client-side entry point for /testimonial
 *
 * Fetches the current session, redirects to sign-in if unauthenticated,
 * then mounts the wizard with the user's name and avatar pre-filled.
 * Query params offerSlug + offerType are forwarded to the wizard.
 */
import { useEffect, useState } from 'react'
import { authClient } from '@/lib/auth-client'
import { resolveAuthAvatarUrl } from '@features/auth/ui/avatar.utils'
import TestimonialWizard from './TestimonialWizard'

type SessionState =
  | { status: 'loading' }
  | { status: 'unauthenticated' }
  | { status: 'ready'; userName: string; userAvatar?: string }

export default function TestimonialWizardPage() {
  const [session, setSession] = useState<SessionState>({ status: 'loading' })

  useEffect(() => {
    let mounted = true

    async function loadSession() {
      try {
        const result = await authClient.getSession()
        const payload =
          result && typeof result === 'object' && 'data' in result
            ? (result as { data?: { user?: Record<string, unknown> } }).data
            : (result as { user?: Record<string, unknown> } | null)

        const sessionUser = payload?.user

        if (!mounted) return

        if (!sessionUser) {
          setSession({ status: 'unauthenticated' })
          return
        }

        setSession({
          status: 'ready',
          userName: String(sessionUser.name ?? 'Utilisateur'),
          userAvatar: resolveAuthAvatarUrl(sessionUser),
        })
      } catch {
        if (mounted) setSession({ status: 'unauthenticated' })
      }
    }

    void loadSession()
    return () => { mounted = false }
  }, [])

  // Redirect to sign-in if unauthenticated
  useEffect(() => {
    if (session.status === 'unauthenticated') {
      window.location.href = `/auth/signin?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`
    }
  }, [session.status])

  const params = typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search)
    : new URLSearchParams()
  const offerSlug = params.get('offerSlug') ?? undefined
  const offerType = params.get('offerType') ?? undefined

  if (session.status === 'loading') {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-base-300 border-t-primary" />
      </div>
    )
  }

  if (session.status !== 'ready') return null

  return (
    <TestimonialWizard
      userName={session.userName}
      userAvatar={session.userAvatar}
      offerSlug={offerSlug}
      offerType={offerType}
    />
  )
}
