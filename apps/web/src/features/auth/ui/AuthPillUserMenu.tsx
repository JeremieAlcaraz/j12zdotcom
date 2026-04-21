import { useEffect, useMemo, useState } from 'react'

import type { MenuItem, UserProfile } from '@jeremie/shared'
import { authClient } from '@/lib/auth-client'
import UserMenu from '@features/user/ui/UserMenu'
import { resolveAuthAvatarUrl } from './avatar.utils'

type Role = 'user' | 'moderator' | 'admin' | string

function roleLabel(role: Role): string {
  if (role === 'admin') return 'Admin'
  if (role === 'moderator') return 'Moderateur'
  return 'Utilisateur'
}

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
  const [role, setRole] = useState<Role>('user')
  const [coinBalance, setCoinBalance] = useState<number | null>(null)
  const [ticketBalance, setTicketBalance] = useState<number | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadUserState() {
      try {
        const [sessionResult, meResponse, walletResponse] = await Promise.all([
          authClient.getSession(),
          fetch('/api/me', { credentials: 'include' }).catch(() => null),
          fetch('/api/me/wallet', { credentials: 'include' }).catch(() => null),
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

        if (meResponse?.ok) {
          const mePayload = (await meResponse.json()) as { user?: { role?: string } }
          if (mounted) {
            setRole(mePayload?.user?.role ?? 'user')
          }
        }

        if (walletResponse?.ok) {
          const walletData = (await walletResponse.json()) as {
            data?: { coinBalance?: number; freeBalance?: number; paidBalance?: number }
          }
          if (mounted) {
            const freeBalance = walletData?.data?.freeBalance ?? 0
            const paidBalance = walletData?.data?.paidBalance ?? 0
            setCoinBalance(walletData?.data?.coinBalance ?? null)
            setTicketBalance(freeBalance + paidBalance)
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
      { label: 'Partager un témoignage', icon: 'heart', variant: 'default', highlight: false },
      { label: 'Parametres', icon: 'settings', variant: 'default', highlight: false },
    ],
    [role],
  )

  if (!user) return null

  return (
    <UserMenu
      user={user}
      coinBalance={coinBalance}
      ticketBalance={ticketBalance}
      menuItems={menuItems}
      subtitle={user.email}
      onMenuItemClick={item => {
        if (item.icon === 'settings' || item.icon === 'user') {
          window.location.href = '/auth/settings'
        } else if (item.icon === 'heart') {
          window.location.href = '/testimonial'
        }
      }}
      onLogout={async () => {
        const result = await authClient.signOut()
        if (result?.error) return
        window.location.reload()
      }}
      onRedeem={wallet => {
        setCoinBalance(wallet.coinBalance)
        setTicketBalance(wallet.freeBalance + wallet.paidBalance)
      }}
    />
  )
}
