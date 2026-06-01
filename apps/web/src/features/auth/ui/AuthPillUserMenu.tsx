import { useEffect, useMemo, useState } from 'react'

import type { MenuItem, UserProfile } from '@jeremie/shared'
import { useWallet } from '@features/gamification'
import { usePublicProfileMenuTarget } from '@features/public-profile'
import { authClient } from '@/lib/auth-client'
import UserMenu from './UserMenu'
import { resolveAuthAvatarUrl } from './avatar.utils'

function mapSessionUserToProfile(sessionUser: Record<string, unknown>): UserProfile {
  const userId = String(sessionUser.id ?? '')
  const name = String(sessionUser.name ?? 'Utilisateur')
  const email = String(sessionUser.email ?? '')
  const avatarUrl = resolveAuthAvatarUrl(sessionUser)

  return {
    userId,
    name,
    email,
    avatarUrl,
    status: 'online',
  }
}

export default function AuthPillUserMenu() {
  const [user, setUser] = useState<UserProfile | null>(null)
  const { wallet, setWallet } = useWallet()
  const publicProfileTarget = usePublicProfileMenuTarget()

  useEffect(() => {
    let mounted = true

    async function loadUserState() {
      try {
        const sessionResult = await authClient.getSession()

        const payload =
          sessionResult && typeof sessionResult === 'object' && 'data' in sessionResult
            ? (sessionResult as { data?: { user?: Record<string, unknown> } }).data
            : (sessionResult as { user?: Record<string, unknown> } | null)

        const sessionUser = payload?.user

        if (!mounted || !sessionUser) {
          return
        }

        setUser(mapSessionUserToProfile(sessionUser))
      } catch {
        if (mounted) {
          setUser(null)
        }
      }
    }

    void loadUserState()

    return () => {
      mounted = false
    }
  }, [])

  const menuItems: MenuItem[] = useMemo(
    () => [
      { label: 'Paramètres', icon: 'settings', variant: 'default', highlight: false },
      { label: publicProfileTarget.label, icon: 'user', variant: 'default', highlight: false },
      { label: 'Partager un témoignage', icon: 'heart', variant: 'default', highlight: false },
    ],
    [publicProfileTarget.label],
  )

  if (!user) return null

  return (
    <UserMenu
      user={user}
      wallet={wallet}
      menuItems={menuItems}
      subtitle={user.email}
      onMenuItemClick={item => {
        if (item.icon === 'settings') {
          window.location.href = '/auth/settings'
        } else if (item.icon === 'user') {
          window.location.href = publicProfileTarget.href
        } else if (item.icon === 'heart') {
          window.location.href = '/testimonial'
        }
      }}
      onLogout={async () => {
        const result = await authClient.signOut()
        if (result?.error) return
        window.location.reload()
      }}
      onRedeem={setWallet}
    />
  )
}
