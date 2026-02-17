import { AuthUIProvider, authViewPaths } from '@daveyplate/better-auth-ui'
import type { SocialProvider } from 'better-auth/social-providers'
import { authClient } from '@/lib/auth-client'

import type { AuthProviderBridgeProps } from './auth-ui.types'

const webAuthViewPaths = {
  ...authViewPaths,
  SIGN_IN: 'signin',
  SIGN_UP: 'signup',
}

const defaultSocialProviders: SocialProvider[] = [
  'github',
  'google',
  'facebook',
  'apple',
]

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
      viewPaths={webAuthViewPaths}
      avatar={true}
      deleteUser={true}
      social={{ providers: defaultSocialProviders }}
      credentials={{ forgotPassword: true }}
      signUp={{ fields: ['name'] }}
    >
      {children}
    </AuthUIProvider>
  )
}
