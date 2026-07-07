import { useEffect, useMemo, useState } from 'react'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import type { AuthEntryViewProps } from './auth-ui.types'

type CallbackStatus = 'checking' | 'success' | 'error'

type CallbackErrorCopy = {
  title: string
  description: string
  hint: string
}

const SESSION_CHECK_ATTEMPTS = 8
const SESSION_CHECK_DELAY_MS = 750

const AUTH_ERROR_COPY: Record<string, CallbackErrorCopy> = {
  please_restart_the_process: {
    title: 'Connexion Google à relancer',
    description:
      "Google a renvoyé une tentative de connexion qui a expiré ou qui a déjà été utilisée.",
    hint: 'Reviens au formulaire de connexion, puis relance Google depuis le bouton de connexion.',
  },
  state_mismatch: {
    title: 'Connexion Google expirée',
    description:
      "Le ticket temporaire de connexion ne correspond plus à celui attendu par le site.",
    hint: 'Cela arrive souvent après un ancien onglet de connexion ou un retour Google rejoué. Relance une nouvelle connexion.',
  },
  invalid_code: {
    title: 'Code Google refusé',
    description: "Google a renvoyé un code que le site ne peut plus valider.",
    hint: 'Relance une nouvelle connexion Google depuis le formulaire.',
  },
  account_not_linked: {
    title: 'Compte Google non lié',
    description: "Ce compte Google n’est pas encore relié à ton compte du site.",
    hint: 'Essaie avec le compte Google attendu ou connecte-toi avec email et mot de passe.',
  },
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => window.setTimeout(resolve, ms))
}

function safeRedirectPath(input: string | undefined): string {
  if (!input) return '/auth/settings'

  try {
    const parsed = new URL(input, window.location.origin)
    if (parsed.origin !== window.location.origin) return '/auth/settings'
    return `${parsed.pathname}${parsed.search}${parsed.hash}` || '/auth/settings'
  } catch {
    return input.startsWith('/') && !input.startsWith('//') ? input : '/auth/settings'
  }
}

function getErrorCopy(error: string | null): CallbackErrorCopy | null {
  if (!error) return null

  const normalized = error.replaceAll(' ', '_').replaceAll('-', '_').toLowerCase()
  return AUTH_ERROR_COPY[normalized] ?? {
    title: 'Connexion Google interrompue',
    description: `Le retour Google a échoué avec le code « ${error} ».`,
    hint: 'Relance une nouvelle connexion. Si le souci revient, utilise email et mot de passe en attendant.',
  }
}

async function browserCanReadSession(): Promise<boolean> {
  const response = await fetch('/api/auth/get-session', {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
    },
  })

  if (!response.ok) {
    return false
  }

  const session = await response.json().catch(() => null)
  return Boolean(session?.user && session?.session)
}

function AuthCallbackStatusView({
  className,
  redirectTo = '/auth/settings',
}: Pick<AuthEntryViewProps, 'className' | 'redirectTo'>) {
  const [status, setStatus] = useState<CallbackStatus>('checking')
  const [message, setMessage] = useState<CallbackErrorCopy | null>(null)

  const errorCopy = useMemo(() => {
    if (typeof window === 'undefined') return null
    const params = new URLSearchParams(window.location.search)
    return getErrorCopy(params.get('error'))
  }, [])

  useEffect(() => {
    let cancelled = false

    async function verifySessionThenRedirect() {
      if (errorCopy) {
        setStatus('error')
        setMessage(errorCopy)
        return
      }

      for (let attempt = 1; attempt <= SESSION_CHECK_ATTEMPTS; attempt += 1) {
        try {
          const hasSession = await browserCanReadSession()
          if (hasSession) {
            if (cancelled) return
            setStatus('success')
            window.location.replace(safeRedirectPath(redirectTo))
            return
          }
        } catch (error) {
          console.warn('[auth] post-callback session check failed', {
            attempt,
            error,
          })
        }

        if (attempt < SESSION_CHECK_ATTEMPTS) {
          await sleep(SESSION_CHECK_DELAY_MS)
        }
      }

      if (!cancelled) {
        setStatus('error')
        setMessage({
          title: 'Session non visible dans le navigateur',
          description:
            'La connexion Google semble avoir répondu, mais le navigateur ne présente pas encore de session utilisable au site.',
          hint: 'Réessaie depuis le formulaire de connexion. Si ça recommence, utilise la connexion email le temps de corriger le compte Google.',
        })
      }
    }

    void verifySessionThenRedirect()

    return () => {
      cancelled = true
    }
  }, [errorCopy, redirectTo])

  if (status === 'error' && message) {
    return (
      <AuthUiFallback
        className={className}
        title={message.title}
        description={`${message.description} ${message.hint}`}
        action={
          <div className="flex flex-wrap gap-2">
            <a className="btn btn-primary btn-sm" href="/auth/signin">
              Réessayer la connexion
            </a>
            <a className="btn btn-ghost btn-sm" href="/auth/signin">
              Utiliser email et mot de passe
            </a>
          </div>
        }
      />
    )
  }

  return (
    <div className={`card border border-base-300 bg-base-100 shadow-sm ${className ?? ''}`}>
      <div className="card-body items-center gap-3 text-center">
        <span className="loading loading-spinner loading-md text-primary" aria-hidden="true" />
        <h2 className="card-title text-base">
          {status === 'success' ? 'Connexion confirmée' : 'Vérification de la connexion'}
        </h2>
        <p className="text-sm text-base-content/70">
          On vérifie que la session Google est bien visible dans ce navigateur avant de te rediriger.
        </p>
      </div>
    </div>
  )
}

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
            description="Le retour de connexion n'a pas pu etre traite correctement. Reviens au formulaire de connexion et réessaie."
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signin">
                Retour à la connexion
              </a>
            }
          />
        )
      }
    >
      <AuthCallbackStatusView className={className} redirectTo={redirectTo} />
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge redirectTo={redirectTo}>{content}</AuthProviderBridge>
}
