import { AuthUIProvider, authViewPaths } from '@daveyplate/better-auth-ui'
import type { SocialProvider } from 'better-auth/social-providers'
import { useMemo } from 'react'
import { authClient } from '@/lib/auth-client'

import type { AuthProviderBridgeProps } from './auth-ui.types'
import { showAuthToast } from './authToast'
import { resolveAuthAvatarUrl } from './avatar.utils'

const webAuthViewPaths = {
  ...authViewPaths,
  SIGN_IN: 'signin',
  SIGN_UP: 'signup',
}

const defaultSocialProviders: SocialProvider[] = ['google']

export default function AuthProviderBridge({
  children,
  basePath = '/auth',
  redirectTo = '/',
  socialProviders = defaultSocialProviders,
  navigate,
  localization,
}: AuthProviderBridgeProps) {
  const social = useMemo(() => ({
    providers: socialProviders,
    signIn: (params: Parameters<typeof authClient.signIn.social>[0]) => {
      const fallbackRedirect = redirectTo || '/'
      const currentOrigin = typeof window !== 'undefined' ? window.location.origin : ''
      const callbackURL = currentOrigin
        ? `${currentOrigin}${basePath}/callback?redirectTo=${encodeURIComponent(fallbackRedirect)}`
        : params.callbackURL

      return authClient.signIn.social({
        ...params,
        callbackURL,
        scopes: ['openid', 'email', 'profile'],
      })
    },
  }), [basePath, redirectTo, socialProviders])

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
      navigate={navigate}
      localization={localization}
      toast={showAuthToast}
      avatar={true}
      deleteUser={{ verification: true }}
      persistClient={true}
      social={social}
      credentials={{ forgotPassword: true }}
      signUp={{ fields: [] }}
    >
      {children}
    </AuthUIProvider>
  )
}
