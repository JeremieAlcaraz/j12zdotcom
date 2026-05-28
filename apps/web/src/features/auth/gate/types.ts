export type UnauthenticatedMode = 'modal' | 'redirect'

/**
 * Business reason used for auth gating and optional analytics.
 * Keep these values stable to preserve observability over time.
 */
export type AuthGateReason =
  | 'event_join'
  | 'product_buy'
  | 'comment_create'
  | 'content_like'
  | (string & {})

export interface AuthGateContext {
  reason: AuthGateReason
  mode: UnauthenticatedMode
  redirectTo?: string
}

export interface AuthGateEvent {
  reason: AuthGateReason
  mode: UnauthenticatedMode
  outcome: 'allowed' | 'blocked'
  timestamp: number
}

export interface AuthGateOptions {
  reason: AuthGateReason
  onUnauthenticated?: UnauthenticatedMode
  redirectTo?: string
  unauthenticatedRedirectUrl?: string
  onBlocked?: (context: AuthGateContext) => void
  onAllowed?: (context: AuthGateContext) => void
}

export type AuthGateAction<T = void> = () => T | Promise<T>

export interface AuthGateAllowedResult<T = void> {
  status: 'allowed'
  value: T
}

export interface AuthGateBlockedResult {
  status: 'blocked'
}

export type AuthGateRunResult<T = void> = AuthGateAllowedResult<T> | AuthGateBlockedResult

export interface AuthGateApi {
  run: <T>(action: AuthGateAction<T>, options: AuthGateOptions) => Promise<AuthGateRunResult<T>>
}
