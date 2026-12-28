import type { ReactNode } from 'react'
import type { AuthLocalization, AuthViewClassNames } from '@daveyplate/better-auth-ui'
import type { SocialProvider } from 'better-auth/social-providers'

export interface AuthUiSharedProps {
  fallback?: ReactNode
  withProvider?: boolean
}

export interface AuthEntryViewProps extends AuthUiSharedProps {
  authViewClassNames?: AuthViewClassNames
  className?: string
  redirectTo?: string
  /** Page entière : le titre de la carte devient le h1 de la page. */
  pageHeading?: boolean
}

export interface AuthUserMenuProps extends AuthUiSharedProps {
  className?: string
  align?: 'center' | 'start' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
  sideOffset?: number
  size?: 'default' | 'icon'
}

export interface AuthProviderBridgeProps {
  children: ReactNode
  basePath?: string
  redirectTo?: string
  socialProviders?: SocialProvider[]
  navigate?: (href: string) => void
  /** Textes de better-auth-ui que certaines cartes ne lisent que dans le contexte. */
  localization?: AuthLocalization
}
