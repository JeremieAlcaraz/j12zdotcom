import AuthProviderBridge from './AuthProviderBridge'
import AuthRoleBadge from './AuthRoleBadge'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import AuthUserMenu from './AuthUserMenu'

export default function AuthNavControls() {
  return (
    <AuthProviderBridge>
      <div className="flex items-center gap-2">
        <AuthSignedIn withProvider={false}>
          <AuthRoleBadge />
          <AuthUserMenu withProvider={false} size="icon" />
        </AuthSignedIn>

        <AuthSignedOut withProvider={false}>
          <a href="/auth/signin" className="btn btn-sm btn-primary">
            Connexion
          </a>
          <a href="/auth/signup" className="btn btn-sm btn-outline">
            Inscription
          </a>
        </AuthSignedOut>
      </div>
    </AuthProviderBridge>
  )
}
