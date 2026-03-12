import { SignedOut } from '@daveyplate/better-auth-ui'
import type { ReactNode } from 'react'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import type { AuthUiSharedProps } from './auth-ui.types'

interface AuthSignedOutProps extends AuthUiSharedProps {
  children: ReactNode
}

export default function AuthSignedOut({
  children,
  fallback = null,
  withProvider = true,
}: AuthSignedOutProps) {
  const content = (
    <AuthUiErrorBoundary fallback={fallback}>
      <SignedOut>{children}</SignedOut>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
