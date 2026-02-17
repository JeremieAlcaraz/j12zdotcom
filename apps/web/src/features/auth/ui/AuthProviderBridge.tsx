import { AuthUIProvider, authViewPaths } from '@daveyplate/better-auth-ui'
import { authClient } from '@/lib/auth-client'

import type { AuthProviderBridgeProps } from './auth-ui.types'

export default function AuthProviderBridge({
  children,
  basePath = '/auth',
  redirectTo = '/',
}: AuthProviderBridgeProps) {
  return (
    <AuthUIProvider
      authClient={authClient}
      basePath={basePath}
      redirectTo={redirectTo}
      viewPaths={authViewPaths}
      credentials={{ forgotPassword: true }}
      signUp={{ fields: ['name'] }}
    >
      {children}
    </AuthUIProvider>
  )
}
