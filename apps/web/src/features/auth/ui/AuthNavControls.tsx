import AuthProviderBridge from './AuthProviderBridge'
import AuthPillUserMenu from './AuthPillUserMenu'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'

export default function AuthNavControls() {
  return (
    <AuthProviderBridge>
      <div className="flex items-center gap-2">
        <AuthSignedIn withProvider={false}>
          <a href="/auth/settings" className="btn btn-sm btn-ghost hidden md:inline-flex">
            Compte
          </a>
          <AuthPillUserMenu />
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
