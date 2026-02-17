import { AuthUIProvider, authViewPaths } from '@daveyplate/better-auth-ui'
import type { SocialProvider } from 'better-auth/social-providers'
import { useMemo } from 'react'
import { authClient } from '@/lib/auth-client'

import type { AuthProviderBridgeProps } from './auth-ui.types'
import { resolveAuthAvatarUrl } from './avatar.utils'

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
  const hooks = {
    useSession: () => {
      const sessionHook = authClient.useSession()
      const dataWithAvatar = useMemo(() => {
        const sessionData = sessionHook.data
        const user = sessionData?.user

        if (!sessionData || !user) {
          return sessionData
        }

        return {
          ...sessionData,
          user: {
            ...user,
            avatarUrl: resolveAuthAvatarUrl(user),
          },
        }
      }, [sessionHook.data])

      return {
        ...sessionHook,
        data: dataWithAvatar,
      }
    },
  }

  return (
    <AuthUIProvider
      authClient={authClient}
      basePath={basePath}
      redirectTo={redirectTo}
      viewPaths={webAuthViewPaths}
      hooks={hooks}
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
