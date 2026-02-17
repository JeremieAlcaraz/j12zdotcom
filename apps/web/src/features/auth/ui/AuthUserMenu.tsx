import { UserButton } from '@daveyplate/better-auth-ui'

import AuthProviderBridge from './AuthProviderBridge'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import type { AuthUserMenuProps } from './auth-ui.types'

export default function AuthUserMenu({
  className,
  align = 'end',
  side = 'bottom',
  sideOffset = 8,
  size = 'icon',
  fallback,
  withProvider = true,
}: AuthUserMenuProps) {
  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Menu utilisateur indisponible"
            description="Le menu de compte ne peut pas etre affiche pour le moment."
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signin">
                Connexion
              </a>
            }
          />
        )
      }
    >
      <UserButton
        className={className}
        align={align}
        side={side}
        sideOffset={sideOffset}
        size={size}
      />
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
