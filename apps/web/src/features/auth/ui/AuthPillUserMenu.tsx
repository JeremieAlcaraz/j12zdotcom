import { useEffect, useMemo, useState } from 'react'

import type { MenuItem, UserProfile } from '@jeremie/shared'
import { authClient } from '@/lib/auth-client'
import UserMenu from '@features/user/ui/UserMenu'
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
  const [coinBalance, setCoinBalance] = useState<number | null>(null)
  const [freeTicketBalance, setFreeTicketBalance] = useState<number | null>(null)
  const [paidTicketBalance, setPaidTicketBalance] = useState<number | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadUserState() {
      try {
        const [sessionResult, walletResponse] = await Promise.all([
          authClient.getSession(),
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

        if (walletResponse?.ok) {
          const walletData = (await walletResponse.json()) as {
            data?: { coinBalance?: number; freeBalance?: number; paidBalance?: number }
          }
          if (mounted) {
            const freeBalance = walletData?.data?.freeBalance ?? 0
            const paidBalance = walletData?.data?.paidBalance ?? 0
            setCoinBalance(walletData?.data?.coinBalance ?? null)
            setFreeTicketBalance(freeBalance)
            setPaidTicketBalance(paidBalance)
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
      { label: 'Partager un témoignage', icon: 'heart', variant: 'default', highlight: false },
    ],
    [],
  )

  if (!user) return null

  return (
    <UserMenu
      user={user}
      coinBalance={coinBalance}
      freeTicketBalance={freeTicketBalance}
      paidTicketBalance={paidTicketBalance}
      menuItems={menuItems}
      subtitle={user.email}
      onMenuItemClick={item => {
        if (item.icon === 'user') {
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
        setFreeTicketBalance(wallet.freeBalance)
        setPaidTicketBalance(wallet.paidBalance)
      }}
    />
  )
}
