import AuthProviderBridge from "@features/auth/ui/AuthProviderBridge"
import AuthRedirectToSignIn from "@features/auth/ui/AuthRedirectToSignIn"
import AuthSignedIn from "@features/auth/ui/AuthSignedIn"
import AuthSignedOut from "@features/auth/ui/AuthSignedOut"
import { authClient } from "@/lib/auth-client"
import { useEffect, useState } from "react"
import PublicProfileSettingsCard from "./PublicProfileSettingsCard"
import "./public-profile.css"

type SessionProfile = {
  name?: string
}

function useSessionProfile(): SessionProfile | null {
  const [profile, setProfile] = useState<SessionProfile | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadSessionProfile() {
      try {
        const sessionResult = await authClient.getSession()
        const payload =
          sessionResult && typeof sessionResult === "object" && "data" in sessionResult
            ? (sessionResult as { data?: { user?: Record<string, unknown> } }).data
            : (sessionResult as { user?: Record<string, unknown> } | null)

        const user = payload?.user
        if (!mounted || !user) return
        setProfile({ name: typeof user.name === "string" ? user.name : undefined })
      } catch {
        if (mounted) setProfile(null)
      }
    }

    void loadSessionProfile()

    return () => {
      mounted = false
    }
  }, [])

  return profile
}

function PublicProfileSettingsContent() {
  const profile = useSessionProfile()

  return (
    <div className="public-profile-settings-shell mx-auto grid w-full gap-5">
      <header className="rounded-3xl border border-base-content/10 bg-base-100 p-5 shadow-sm shadow-base-content/5 sm:p-6">
        <p className="text-xs font-bold uppercase tracking-wide text-primary">Profil public</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-base-content sm:text-4xl">
          Ton espace public, tranquillement.
        </h1>
        <p className="mt-3 max-w-2xl text-sm font-medium leading-relaxed text-base-content/80">
          Prépare ta page publique. Rien n’est publié sans ton accord.
        </p>
      </header>

      <PublicProfileSettingsCard defaultDisplayName={profile?.name} />
    </div>
  )
}

export default function PublicProfileSettingsView() {
  return (
    <AuthProviderBridge>
      <AuthSignedIn withProvider={false}>
        <PublicProfileSettingsContent />
      </AuthSignedIn>
      <AuthSignedOut withProvider={false}>
        <div className="mx-auto max-w-xl rounded-2xl border border-base-content/10 bg-base-100 p-5 text-sm text-base-content/80">
          Redirection vers la page de connexion...
        </div>
        <AuthRedirectToSignIn withProvider={false} />
      </AuthSignedOut>
    </AuthProviderBridge>
  )
}
