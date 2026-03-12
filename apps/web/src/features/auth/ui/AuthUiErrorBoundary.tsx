import { Component, type ErrorInfo, type ReactNode } from 'react'

interface AuthUiErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface AuthUiErrorBoundaryState {
  hasError: boolean
}

export class AuthUiErrorBoundary extends Component<
  AuthUiErrorBoundaryProps,
  AuthUiErrorBoundaryState
> {
  state: AuthUiErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): AuthUiErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[auth-ui] render failure', error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? null
    }

    return this.props.children
  }
}
