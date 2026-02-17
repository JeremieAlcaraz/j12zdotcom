import { SignedIn } from '@daveyplate/better-auth-ui'
import type { ReactNode } from 'react'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import type { AuthUiSharedProps } from './auth-ui.types'

interface AuthSignedInProps extends AuthUiSharedProps {
  children: ReactNode
}

export default function AuthSignedIn({
  children,
  fallback = null,
  withProvider = true,
}: AuthSignedInProps) {
  const content = (
    <AuthUiErrorBoundary fallback={fallback}>
      <SignedIn>{children}</SignedIn>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
