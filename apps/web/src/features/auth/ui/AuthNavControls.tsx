import AuthProviderBridge from './AuthProviderBridge'
import AuthPillUserMenu from './AuthPillUserMenu'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'

export default function AuthNavControls() {
  return (
    <AuthProviderBridge>
      <div className="flex items-center gap-2">
        <AuthSignedIn withProvider={false}>
          <AuthPillUserMenu />
        </AuthSignedIn>

        <AuthSignedOut withProvider={false}>
          <a href="/auth/signin" className="btn btn-sm btn-primary hidden sm:inline-flex">
            Connexion
          </a>
          <a href="/auth/signup" className="btn btn-sm btn-outline hidden sm:inline-flex">
            Inscription
          </a>
        </AuthSignedOut>
      </div>
    </AuthProviderBridge>
  )
}
