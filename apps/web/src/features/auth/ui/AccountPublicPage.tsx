import { useEffect, useState } from 'react'

import { getMyPublicProfile, type EditablePublicProfile } from '@features/public-profile/api/publicProfileSettingsApi'
import { authClient } from '@/lib/auth-client'
import { resolveAuthAvatarUrl } from './avatar.utils'

/** Bande « Ta page publique » : en ligne, brouillon ou pas encore créée. */
export default function AccountPublicPage() {
  const user = authClient.useSession().data?.user
  const [profile, setProfile] = useState<EditablePublicProfile | null>()

  useEffect(() => {
    let mounted = true
    getMyPublicProfile()
      .then(loaded => { if (mounted) setProfile(loaded) })
      // La bande garde alors son texte général et son lien
      .catch(() => undefined)
    return () => { mounted = false }
  }, [])

  const isOnline = profile?.isPublic

  return (
    <section className="soft-wrap soft-section" aria-labelledby="page-publique-titre">
      <div className="account-band" data-tone="pale">
        <div className="account-disc">
          {user && <img src={profile?.avatarUrl || resolveAuthAvatarUrl(user)} alt="" />}
        </div>
        <div>
          <h2 id="page-publique-titre">Ta page publique</h2>
          {isOnline ? (
            <p>Elle est en ligne sur <b>{window.location.host}/u/{profile.profileName}</b></p>
          ) : profile ? (
            <p>Elle est prête à être complétée. Tu la mets en ligne quand elle te plaît.</p>
          ) : (
            <p>Présente-toi, et montre tes badges et tes ateliers si tu en as envie.</p>
          )}
        </div>
        <div className="soft-actions">
          <a className="soft-button" href="/auth/profile">{profile === null ? 'Créer ma page' : 'Modifier ma page'}</a>
          {isOnline && <a className="soft-link" href={`/u/${profile.profileName}`}>La voir</a>}
        </div>
      </div>
    </section>
  )
}
