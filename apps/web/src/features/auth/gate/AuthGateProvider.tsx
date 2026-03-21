import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'

import { authClient } from '@/lib/auth-client'

import AuthProviderBridge from '../ui/AuthProviderBridge'
import SignInView from '../ui/SignInView'
import type {
  AuthGateApi,
  AuthGateContext,
  AuthGateEvent,
  AuthGateOptions,
  AuthGateRunResult,
} from './types'

const AuthGateContextReact = createContext<AuthGateApi | null>(null)

interface LoginPromptState {
  isOpen: boolean
  redirectTo: string
}

interface AuthGateProviderProps {
  children: ReactNode
  onEvent?: (event: AuthGateEvent) => void
}

const defaultRedirectTo = () => {
  if (typeof window === 'undefined') return '/'
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

const redirectToSignIn = (redirectTo: string) => {
  if (typeof window === 'undefined') return
  window.location.href = `/auth/signin?redirect=${encodeURIComponent(redirectTo)}`
}

export default function AuthGateProvider({ children, onEvent }: AuthGateProviderProps) {
  const session = authClient.useSession()
  const isAuthenticated = Boolean(session.data?.session)

  const [loginPrompt, setLoginPrompt] = useState<LoginPromptState>({
    isOpen: false,
    redirectTo: '/',
  })

  useEffect(() => {
    if (!isAuthenticated) return
    if (!loginPrompt.isOpen) return
    setLoginPrompt(prev => ({ ...prev, isOpen: false }))
  }, [isAuthenticated, loginPrompt.isOpen])

  const emitEvent = useCallback(
    (context: AuthGateContext, outcome: AuthGateEvent['outcome']) => {
      const event: AuthGateEvent = {
        reason: context.reason,
        mode: context.mode,
        outcome,
        timestamp: Date.now(),
      }

      if (import.meta.env.DEV) {
        console.debug('[auth-gate]', event)
      }

      onEvent?.(event)
    },
    [onEvent]
  )

  const run = useCallback(
    async <T,>(action: () => T | Promise<T>, options: AuthGateOptions): Promise<AuthGateRunResult<T>> => {
      const mode = options.onUnauthenticated ?? 'modal'
      const redirectTo = options.redirectTo ?? defaultRedirectTo()
      const context: AuthGateContext = {
        reason: options.reason,
        mode,
        redirectTo,
      }

      if (isAuthenticated) {
        const value = await action()
        emitEvent(context, 'allowed')
        options.onAllowed?.(context)
        return { status: 'allowed', value }
      }

      emitEvent(context, 'blocked')
      options.onBlocked?.(context)

      if (mode === 'redirect') {
        redirectToSignIn(redirectTo)
      } else {
        setLoginPrompt({
          isOpen: true,
          redirectTo,
        })
      }

      return { status: 'blocked' }
    },
    [emitEvent, isAuthenticated]
  )

  const contextValue = useMemo<AuthGateApi>(() => ({ run }), [run])

  return (
    <AuthGateContextReact.Provider value={contextValue}>
      {children}

      {loginPrompt.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-base-content/55 p-4">
          <div className="relative w-full max-w-2xl rounded-2xl border border-base-300 bg-base-100 p-4 shadow-2xl">
            <button
              type="button"
              onClick={() => setLoginPrompt(prev => ({ ...prev, isOpen: false }))}
              className="btn btn-ghost btn-sm absolute right-2 top-2"
              aria-label="Fermer la connexion"
            >
              Fermer
            </button>

            <div className="pt-6">
              <AuthProviderBridge redirectTo={loginPrompt.redirectTo}>
                <SignInView withProvider={false} redirectTo={loginPrompt.redirectTo} />
              </AuthProviderBridge>
            </div>
          </div>
        </div>
      )}
    </AuthGateContextReact.Provider>
  )
}

export { AuthGateContextReact }
