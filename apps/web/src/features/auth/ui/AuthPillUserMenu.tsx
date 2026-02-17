import { useEffect, useMemo, useState } from 'react'

import type { MenuItem, UserProfile } from '@jeremie/shared'
import { authClient } from '@/lib/auth-client'
import UserMenu from '@features/user/ui/UserMenu'

type Role = 'user' | 'moderator' | 'admin' | string

function roleLabel(role: Role): string {
  if (role === 'admin') return 'Admin'
  if (role === 'moderator') return 'Moderateur'
  return 'Utilisateur'
}

function defaultAvatar(name: string): string {
  const seed = encodeURIComponent(name || 'user')
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${seed}`
}

function mapSessionUserToProfile(sessionUser: Record<string, unknown>): UserProfile {
  const userId = String(sessionUser.id ?? '')
  const name = String(sessionUser.name ?? 'Utilisateur')
  const email = String(sessionUser.email ?? '')
  const avatarUrl =
    typeof sessionUser.image === 'string' && sessionUser.image.length > 0
      ? sessionUser.image
      : defaultAvatar(name)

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
  const [role, setRole] = useState<Role>('user')

  useEffect(() => {
    let mounted = true

    async function loadUserState() {
      try {
        const [sessionResult, meResponse] = await Promise.all([
          authClient.getSession(),
          fetch('/api/me', { credentials: 'include' }).catch(() => null),
        ])

        const payload =
          sessionResult && typeof sessionResult === 'object' && 'data' in sessionResult
            ? (sessionResult as { data?: { user?: Record<string, unknown> } }).data
            : (sessionResult as { user?: Record<string, unknown> } | null)

        const sessionUser = payload?.user

        if (!mounted || !sessionUser) {
          return
        }

        setUser(mapSessionUserToProfile(sessionUser))

        if (meResponse && meResponse.ok) {
          const mePayload = (await meResponse.json()) as { user?: { role?: string } }
          if (mounted) {
            setRole(mePayload?.user?.role ?? 'user')
          }
        }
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
      { label: 'Mon profil', icon: 'user', variant: 'default', highlight: false },
      { label: roleLabel(role), icon: 'sparkles', variant: 'default', highlight: role !== 'user' },
      { label: 'Parametres', icon: 'settings', variant: 'default', highlight: false },
    ],
    [role],
  )

  if (!user) return null

  return (
    <UserMenu
      user={user}
      menuItems={menuItems}
      subtitle={roleLabel(role)}
      onMenuItemClick={item => {
        if (item.icon === 'settings' || item.icon === 'user') {
          window.location.href = '/auth/settings'
        }
      }}
      onLogout={async () => {
        const result = await authClient.signOut()
        if (result?.error) return
        window.location.reload()
      }}
    />
  )
}
