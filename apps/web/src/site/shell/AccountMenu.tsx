import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react'
import { Heart, LogOut, Mail, Moon, Search, Settings, ShoppingBag, User } from 'lucide-react'

import RedeemDialog from '@features/auth/ui/RedeemDialog'
import { resolveAuthAvatarUrl } from '@features/auth/ui/avatar.utils'
import { useWallet } from '@features/gamification'
import { HeaderInbox, type HeaderInboxHandle } from '@features/notifications'
import { SearchModal, type SearchModalHandle } from '@features/search'
import { currentTheme, toggleTheme } from '@site/providers/ThemeProvider'
import { authClient } from '@/lib/auth-client'
import { usePanelPop } from './usePanelPop'

/** Laisse le temps de passer de la photo au panneau sans qu'il se referme. */
const HOVER_CLOSE_DELAY = 250

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  return () => observer.disconnect()
}

function Balance({ icon, name, count }: { icon: string; name: string; count: number }) {
  return (
    <li title={name}>
      <img src={icon} alt={name} />
      {count}
    </li>
  )
}

function LinkRow({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <a href={href} className="account-panel__row">
      {icon}
      {children}
    </a>
  )
}

/** Bouton du compte et son panneau : connexion ou menu du compte, messages, recherche et mode nuit. */
export default function AccountMenu({ showInbox }: { showInbox: boolean }) {
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const searchRef = useRef<SearchModalHandle>(null)
  const inboxRef = useRef<HeaderInboxHandle>(null)
  const [isOpen, setIsOpen] = useState(false)
  const { panelRef, isRendered } = usePanelPop(isOpen)
  /** Ouvert au survol : le panneau se referme quand la souris s'en va. Un clic le garde ouvert. */
  const openedByHoverRef = useRef(false)
  const hoverCloseTimerRef = useRef<number | undefined>(undefined)
  const [isRedeemOpen, setIsRedeemOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)

  const session = authClient.useSession()
  const { wallet, setWallet } = useWallet()
  const isNight = useSyncExternalStore(subscribeToTheme, currentTheme) === 'night'

  const user = session.data?.user
  const hasInbox = showInbox && Boolean(user)
  const hasUnread = hasInbox && unreadCount > 0

  const close = () => {
    setIsOpen(false)
    buttonRef.current?.focus()
  }

  const handlePointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse') return
    window.clearTimeout(hoverCloseTimerRef.current)
    // Les messages s'ouvrent à la même place
    if (isOpen || document.querySelector('.site-nav__panel:not(.account-panel)')) return
    openedByHoverRef.current = true
    setIsOpen(true)
  }

  const handlePointerLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== 'mouse' || !openedByHoverRef.current) return
    window.clearTimeout(hoverCloseTimerRef.current)
    hoverCloseTimerRef.current = window.setTimeout(() => {
      if (openedByHoverRef.current && !panelRef.current?.contains(document.activeElement)) setIsOpen(false)
    }, HOVER_CLOSE_DELAY)
  }

  const handleButtonClick = () => {
    const keepsOpen = isOpen && openedByHoverRef.current
    openedByHoverRef.current = false
    if (!keepsOpen) setIsOpen(open => !open)
  }

  useEffect(() => () => window.clearTimeout(hoverCloseTimerRef.current), [])

  /** Ferme d'abord le panneau : la fenêtre ouverte rend ensuite le focus au bouton du compte. */
  const closeThen = (open: () => void) => () => {
    close()
    open()
  }

  useEffect(() => {
    if (!isOpen) return undefined

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const logout = async () => {
    const result = await authClient.signOut()
    if (result?.error) return
    window.location.reload()
  }

  return (
    <>
      <div
        ref={rootRef}
        style={{ display: 'contents' }}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onBlur={event => {
          const next = event.relatedTarget
          if (next && !event.currentTarget.contains(next)) setIsOpen(false)
        }}
      >
        <button
          ref={buttonRef}
          type="button"
          className="site-nav__item site-nav__account"
          aria-label={hasUnread ? `Compte, ${unreadCount} messages non lus` : 'Compte'}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={handleButtonClick}
        >
          <span className="site-nav__avatar">
            {user ? (
              <img src={resolveAuthAvatarUrl(user)} alt="" />
            ) : (
              <User size="1.375rem" aria-hidden="true" />
            )}
            {hasUnread && <span className="site-nav__unread" />}
          </span>
          <span className="site-nav__account-label">Compte</span>
        </button>

        {isRendered && (
          <div
            ref={panelRef}
            id={panelId}
            className="site-nav__panel account-panel"
            role="group"
            aria-label="Compte"
            inert={!isOpen}
          >
            {user && (
              <>
                <p className="account-panel__user">
                  {user.name}
                  <small>{user.email}</small>
                </p>
                {wallet && (
                  <ul className="account-panel__wallet">
                    <Balance icon="/ticket-free.svg" name="Tickets Roses" count={wallet.freeBalance} />
                    <Balance icon="/ticket-paid.svg" name="Tickets Violets" count={wallet.paidBalance} />
                    <Balance icon="/love-coin.svg" name="Love Coins" count={wallet.coinBalance} />
                  </ul>
                )}
                {wallet?.canRedeemTicket && (
                  <button
                    type="button"
                    className="account-panel__row"
                    onClick={closeThen(() => setIsRedeemOpen(true))}
                  >
                    <img src="/love-coin.svg" alt="" />
                    Échanger {wallet.coinsPerTicket} Love Coins contre 1 Ticket Violet
                  </button>
                )}
                <LinkRow href="/auth/settings" icon={<Settings aria-hidden="true" />}>
                  Mon compte
                </LinkRow>
                <LinkRow href="/auth/orders" icon={<ShoppingBag aria-hidden="true" />}>
                  Mes commandes
                </LinkRow>
                <LinkRow href="/auth/profile" icon={<User aria-hidden="true" />}>
                  Mon profil public
                </LinkRow>
                <LinkRow href="/testimonial" icon={<Heart aria-hidden="true" />}>
                  Donner mon avis
                </LinkRow>
              </>
            )}

            {!user && !session.isPending && (
              <>
                <a href="/auth/signin" className="soft-button">
                  Se connecter
                </a>
                <a href="/auth/signup" className="soft-button soft-button--outline">
                  Créer un compte
                </a>
                <p className="account-panel__gift">
                  <img src="/ticket-free.svg" alt="" />
                  Un Ticket Rose offert à l’inscription
                </p>
              </>
            )}

            {(user || !session.isPending) && <hr />}

            {hasInbox && (
              <button
                type="button"
                className="account-panel__row"
                onClick={closeThen(() => inboxRef.current?.open())}
              >
                <Mail aria-hidden="true" />
                Mes messages
                {hasUnread && <span className="account-panel__end">{unreadCount} non lus</span>}
              </button>
            )}
            <button
              type="button"
              className="account-panel__row"
              onClick={closeThen(() => searchRef.current?.open())}
            >
              <Search aria-hidden="true" />
              Rechercher
              <span className="account-panel__end account-panel__shortcut" aria-hidden="true">
                ⌘K
              </span>
            </button>
            <button
              type="button"
              role="switch"
              aria-checked={isNight}
              className="account-panel__row"
              // Au clavier, le clic n'a pas de position : le cercle part alors du centre
              onClick={event => toggleTheme(event.detail > 0 ? event.nativeEvent : undefined)}
            >
              <Moon aria-hidden="true" />
              Mode nuit
              <span className="account-panel__switch" />
            </button>

            {user && (
              <>
                <hr />
                <button type="button" className="account-panel__row" onClick={logout}>
                  <LogOut aria-hidden="true" />
                  Se déconnecter
                </button>
              </>
            )}
          </div>
        )}
      </div>

      <SearchModal ref={searchRef} />
      {hasInbox && (
        <HeaderInbox ref={inboxRef} triggerRef={buttonRef} onUnreadCountChange={setUnreadCount} />
      )}
      {isRedeemOpen && wallet && (
        <RedeemDialog
          coinsPerTicket={wallet.coinsPerTicket}
          onRedeem={setWallet}
          onClose={() => {
            setIsRedeemOpen(false)
            buttonRef.current?.focus()
          }}
        />
      )}
    </>
  )
}
