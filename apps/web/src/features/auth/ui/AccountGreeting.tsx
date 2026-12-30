import { useRef, useState, useSyncExternalStore } from 'react'
import { Camera } from 'lucide-react'

import { authClient } from '@/lib/auth-client'
import { buildAuthAvatarSeed, buildAuthAvatarUrl, optimizeAvatarForUpload, resolveAuthAvatarUrl } from './avatar.utils'

const UPLOAD_ERRORS: Record<string, string> = {
  too_large_hard: 'Cette image est trop lourde. Choisis-en une de moins de 10 Mo.',
  gif_too_large: 'Ce GIF est trop lourd. Choisis-en un de moins de 4 Mo.',
  invalid_type: 'Choisis une image JPG, PNG, GIF ou WebP.',
}

const neverChanges = () => () => {}

/** « Bonjour » et photo du compte, avec le changement de photo. */
export default function AccountGreeting() {
  // Le menu peut connaître le compte avant cette partie : React part du HTML du serveur, sans compte, puis l'affiche aussitôt.
  const isHydrated = useSyncExternalStore(neverChanges, () => true, () => false)
  const session = authClient.useSession()
  const user = isHydrated ? session.data?.user : undefined
  const inputRef = useRef<HTMLInputElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const defaultAvatar = user ? buildAuthAvatarUrl(buildAuthAvatarSeed(user)) : ''
  const avatar = user ? resolveAuthAvatarUrl(user) : ''
  const firstName = user?.name?.trim().split(/\s+/)[0]

  const saveAvatar = async (getImage: () => string | Promise<string>, failure: string) => {
    setError(null)
    setIsSaving(true)
    try {
      const result = await authClient.updateUser({ image: await getImage() })
      if (result.error) throw new Error('update_failed')
    } catch (cause) {
      setError((cause instanceof Error && UPLOAD_ERRORS[cause.message]) || failure)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div>
      <div className="account-who">
        <div className="account-avatar">
          <div className="account-disc">{user && <img src={avatar} alt="Ta photo" />}</div>
          <button
            type="button"
            className="account-camera"
            aria-label={isSaving ? 'Ta photo s’enregistre' : 'Changer ma photo'}
            disabled={!user || isSaving}
            onClick={() => inputRef.current?.click()}
          >
            <Camera aria-hidden="true" />
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/gif,image/webp"
            hidden
            onChange={event => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (file) void saveAvatar(() => optimizeAvatarForUpload(file), 'Ta photo ne s’enregistre pas pour le moment. Réessaie dans un instant.')
            }}
          />
        </div>
        <h1>Bonjour{firstName && ` ${firstName}`}</h1>
      </div>
      {user?.image && avatar !== defaultAvatar && (
        <button
          type="button"
          className="soft-link account-photo-remove"
          disabled={isSaving}
          onClick={() => void saveAvatar(() => defaultAvatar, 'Ta photo ne se retire pas pour le moment. Réessaie dans un instant.')}
        >
          Retirer ma photo
        </button>
      )}
      {error && <p className="account-error" role="alert">{error}</p>}
    </div>
  )
}
