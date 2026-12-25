import { useMemo } from 'react'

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

interface AuthNavControlsProps {
  variant?: 'navbar' | 'mobile-menu'
}

export default function AuthNavControls({ variant = 'navbar' }: AuthNavControlsProps) {
  const session = authClient.useSession()
  const { wallet, setWallet } = useWallet()
  const publicProfileTarget = usePublicProfileMenuTarget()

  const menuItems: MenuItem[] = useMemo(
    () => [
      { label: 'Paramètres', icon: 'settings', variant: 'default', highlight: false },
      { label: publicProfileTarget.label, icon: 'user', variant: 'default', highlight: false },
      { label: 'Partager un témoignage', icon: 'heart', variant: 'default', highlight: false },
    ],
    [publicProfileTarget.label],
  )

  const sessionUser = session.data?.user as Record<string, unknown> | undefined

  if (session.isPending) {
    if (variant === 'mobile-menu') return null

    return <div className="hidden h-8 w-32 sm:block" aria-hidden="true" />
  }

  if (!sessionUser) {
    if (variant === 'mobile-menu') {
      return (
        <>
          <li className="sm:hidden">
            <a href="/auth/signin" className="font-medium">
              Connexion
            </a>
          </li>
          <li className="sm:hidden">
            <a href="/auth/signup" className="font-medium">
              Inscription
            </a>
          </li>
        </>
      )
    }

    return (
      <div className="hidden items-center gap-5 text-base font-bold sm:flex">
        <a href="/auth/signin" className="py-2 underline-offset-4 hover:underline">
          Connexion
        </a>
        <a href="/auth/signup" className="soft-button soft-button--outline soft-button--small">
          Inscription
        </a>
      </div>
    )
  }

  if (variant === 'mobile-menu') return null

  const user = mapSessionUserToProfile(sessionUser)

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
