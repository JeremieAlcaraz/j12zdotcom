import AccountPage from "@features/auth/ui/AccountPage"
import { authClient } from "@/lib/auth-client"
import PublicProfileSettingsCard from "./PublicProfileSettingsCard"
import "./public-profile.css"

function PublicProfileSettingsContent() {
  const user = authClient.useSession().data?.user
  if (!user) return null
  return <PublicProfileSettingsCard defaultDisplayName={user.name} defaultAvatarUrl={user.image ?? undefined} />
}

export default function PublicProfileSettingsView() {
  return <AccountPage><PublicProfileSettingsContent /></AccountPage>
}
