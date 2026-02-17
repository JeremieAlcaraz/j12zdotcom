import type { ReactNode } from 'react'

export interface AuthUiSharedProps {
  fallback?: ReactNode
  withProvider?: boolean
}

export interface AuthEntryViewProps extends AuthUiSharedProps {
  className?: string
  redirectTo?: string
}

export interface AuthSettingsViewProps extends AuthUiSharedProps {
  className?: string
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
}
