/**
 * UserMenu - Interactive User Menu Component
 *
 * Avatar pill qui s'étend au hover et affiche un dropdown menu au clic.
 * Avec gestion du click outside et animations smooth.
 *
 * @example
 * ```astro
 * <UserMenu
 *   user={currentUser}
 *   onLogout={() => console.log('logout')}
 *   client:load
 * />
 * ```
 */

import { useState, useRef, useEffect } from 'react'
import { ChevronDown, Heart, LogOut, Settings, User as UserIcon, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import type { UserProfile, MenuItem } from '@jeremie/shared'

interface UserMenuProps {
  user: UserProfile
  menuItems?: MenuItem[]
  onLogout?: () => void
  onMenuItemClick?: (item: MenuItem) => void
  subtitle?: string
  className?: string
  coinBalance?: number | null
  freeTicketBalance?: number | null
  paidTicketBalance?: number | null
  onRedeem?: (wallet: { coinBalance: number; freeBalance: number; paidBalance: number }) => void
}

// Composant interne : DropdownMenuItem
interface DropdownMenuItemProps {
  icon?: React.ReactNode
  label: React.ReactNode
  onClick: () => void
  variant?: 'default' | 'danger'
  highlight?: boolean
  hideIconBg?: boolean
}

function DropdownMenuItem({
  icon,
  label,
  onClick,
  variant = 'default',
  highlight = false,
  hideIconBg = false,
}: DropdownMenuItemProps) {
  const baseStyles =
    'flex items-center gap-2 w-full px-3 py-2 text-xs font-semibold rounded-xl transition-all duration-200 group'

  const variantStyles = {
    default: highlight
      ? 'bg-gradient-to-r from-warning/10 to-accent/10 text-accent-content hover:to-accent/20 hover:shadow-sm'
      : 'text-base-content/70 hover:bg-base-200 hover:text-base-content',
    danger: 'text-error hover:bg-error/10 hover:text-error',
  }

  const iconBgStyles =
    variant === 'danger'
      ? 'bg-error/10 text-error group-hover:bg-error/20'
      : highlight
        ? 'bg-accent/20 text-accent-content group-hover:bg-base-100'
        : 'bg-base-200 text-base-content/60 group-hover:bg-base-100 group-hover:shadow-sm'

  return (
    <button onClick={onClick} className={`${baseStyles} ${variantStyles[variant]}`}>
      {icon && (
        <span
          className={hideIconBg ? 'flex items-center justify-center' : `rounded-lg p-1.5 transition-colors ${iconBgStyles}`}
        >
          {icon}
        </span>
      )}
      {label}
    </button>
  )
}

export default function UserMenu({
  user,
  menuItems,
  onLogout,
  onMenuItemClick,
  subtitle = 'Pro Member',
  className = '',
  coinBalance,
  freeTicketBalance,
  paidTicketBalance,
  onRedeem,
}: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isRedeemConfirmOpen, setIsRedeemConfirmOpen] = useState(false)
  const [isRedeeming, setIsRedeeming] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  // Close on Escape key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isRedeemConfirmOpen) {
          setIsRedeemConfirmOpen(false)
          return
        }
        setIsOpen(false)
      }
    }

    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isRedeemConfirmOpen])

  const toggleMenu = () => setIsOpen(!isOpen)

  const executeRedeem = async () => {
    setIsRedeeming(true)
    try {
      const res = await fetch('/api/me/coins/redeem', {
        method: 'POST',
        credentials: 'include',
      })
      const data = (await res.json()) as {
        success: boolean
        data?: { coinBalance?: number; freeBalance?: number; paidBalance?: number }
        error?: string
      }
      if (
        data.success &&
        data.data?.coinBalance !== undefined &&
        data.data?.freeBalance !== undefined &&
        data.data?.paidBalance !== undefined
      ) {
        toast.success('✨ 1 ticket gagné ! Tu as échangé 100 Love Coins.')
        onRedeem?.({
          coinBalance: data.data.coinBalance,
          freeBalance: data.data.freeBalance,
          paidBalance: data.data.paidBalance,
        })
      } else {
        toast.error(data.error ?? "Échec de l'échange")
      }
    } catch {
      toast.error("Erreur lors de l'échange")
    } finally {
      setIsRedeeming(false)
      setIsRedeemConfirmOpen(false)
    }
  }

  // Menu items par défaut si non fournis
  const defaultMenuItems: MenuItem[] = [
    { label: 'My Profile', icon: 'user', variant: 'default', highlight: false },
    { label: 'Upgrade Plan', icon: 'sparkles', variant: 'default', highlight: true },
    { label: 'Settings', icon: 'settings', variant: 'default', highlight: false },
  ]

  const items = menuItems || defaultMenuItems

  // Mapper les noms d'icônes aux composants Lucide
  const iconMap: Record<string, React.ReactNode> = {
    user: <UserIcon size={14} />,
    sparkles: <Sparkles size={14} />,
    settings: <Settings size={14} />,
    heart: <Heart size={14} />,
    logout: <LogOut size={14} />,
  }

  return (
    <div className={`relative ${className}`} ref={menuRef}>
      {/* Avatar Pill Trigger */}
      <button
        onClick={toggleMenu}
        className={`border-primary/20 bg-base-100 hover:bg-base-100/80 group flex items-center rounded-full border p-1 shadow-md transition-all duration-[1500ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:shadow-lg ${isOpen ? 'ring-primary/30 scale-105 pr-3.5 ring-2 ring-offset-2' : 'pr-1 hover:pr-3.5'} `}
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-label="User menu"
      >
        <div className="relative shrink-0">
          <img
            src={user.avatarUrl}
            alt={user.name}
            className="border-primary/10 h-7 w-7 rounded-full border-2 object-cover shadow-sm"
          />
          {user.status && (
            <div
              className={`border-base-100 absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 ${
                user.status === 'online'
                  ? 'bg-success'
                  : user.status === 'away'
                    ? 'bg-warning'
                    : user.status === 'busy'
                      ? 'bg-error'
                      : 'bg-base-300'
              }`}
              aria-label={`Status: ${user.status}`}
            />
          )}
        </div>

        <div
          className={`flex items-center overflow-hidden whitespace-nowrap transition-all duration-[1500ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            isOpen
              ? 'ml-2 max-w-[200px] opacity-100'
              : 'ml-0 max-w-0 opacity-0 group-hover:ml-2 group-hover:max-w-[200px] group-hover:opacity-100'
          } `}
        >
          <div className="flex flex-col items-start text-xs">
            <span className="text-base-content group-hover:text-primary font-bold transition-colors">
              {user.name}
            </span>
            <span className="text-base-content/50 text-[10px] font-medium">{subtitle}</span>
          </div>

          {freeTicketBalance !== null &&
          freeTicketBalance !== undefined &&
          paidTicketBalance !== null &&
          paidTicketBalance !== undefined &&
          coinBalance !== null &&
          coinBalance !== undefined ? (
            <div className="ml-1 origin-right scale-[0.69] text-[7px] font-semibold leading-none text-base-content/60">
              <div className="grid grid-cols-3 items-center gap-x-0 gap-y-0">
                <span className="inline-flex h-3 w-3 items-center justify-center">
                  <img src="/ticket-free.svg" alt="Ticket gratuit" className="h-3 w-3" />
                </span>
                <span className="inline-flex w-2 items-center justify-end">x</span>
                <span className="inline-flex w-3.5 items-center justify-end tabular-nums">{freeTicketBalance}</span>

                <span className="inline-flex h-3 w-3 items-center justify-center">
                  <img src="/ticket-paid.svg" alt="Ticket payant" className="h-3 w-3" />
                </span>
                <span className="inline-flex w-2 items-center justify-end">x</span>
                <span className="inline-flex w-3.5 items-center justify-end tabular-nums">{paidTicketBalance}</span>

                <span className="inline-flex h-3 w-3 items-center justify-center">
                  <img src="/love-coin.svg" alt="Love coin" className="h-3 w-3" />
                </span>
                <span className="inline-flex w-2 items-center justify-end">x</span>
                <span className="inline-flex w-3.5 items-center justify-end tabular-nums">{coinBalance}</span>
              </div>
            </div>
          ) : null}

          <ChevronDown
            size={12}
            className={`text-base-content/50 ml-2 transition-transform duration-[1500ms] ease-in-out ${isOpen ? 'text-primary rotate-180' : ''} `}
          />
        </div>
      </button>

      {/* Dropdown Menu */}
      <div
        className={`cubic-bezier(0.34, 1.56, 0.64, 1) border-base-300/50 bg-base-100/95 absolute right-0 top-full z-50 mt-2 w-56 origin-top-right transform rounded-2xl border p-1.5 shadow-xl backdrop-blur-xl transition-all duration-300 ${
          isOpen
            ? 'visible translate-y-0 scale-100 opacity-100'
            : 'pointer-events-none invisible -translate-y-2 scale-95 opacity-0'
        } `}
        role="menu"
        aria-orientation="vertical"
      >
        {/* Menu Header with User Info */}
        <div className="from-primary/10 to-secondary/10 mb-1.5 rounded-xl bg-gradient-to-r px-3 py-2">
          <p className="text-primary mb-0.5 text-[10px] font-semibold uppercase tracking-wider">
            Signed in as
          </p>
          <p className="text-base-content truncate text-xs font-bold">{user.email}</p>
        </div>

        {/* Menu Items */}
        <div className="flex flex-col gap-1">
          {items.map((item, index) => (
            <DropdownMenuItem
              key={index}
              icon={iconMap[item.icon || 'user']}
              label={item.label}
              onClick={() => {
                onMenuItemClick?.(item)
                setIsOpen(false)
              }}
              variant={item.variant}
              highlight={item.highlight}
            />
          ))}

          {onRedeem && coinBalance !== null && coinBalance !== undefined && coinBalance >= 100 && (
            <>
              <div className="bg-base-300 mx-1.5 my-0.5 h-px" />
              <DropdownMenuItem
                label={
                  <span className="flex items-center gap-1.5">
                    <span>Échanger 100</span>
                    <img src="/love-coin.svg" alt="Love coin" className="h-4 w-4" />
                    <span>contre</span>
                    <img src="/ticket-paid.svg" alt="Ticket payant" className="h-4 w-4" />
                  </span>
                }
                hideIconBg={true}
                onClick={() => {
                  setIsOpen(false)
                  setIsRedeemConfirmOpen(true)
                }}
                variant="default"
                highlight={false}
              />
            </>
          )}

          <div className="bg-base-300 mx-1.5 my-0.5 h-px" />

          <DropdownMenuItem
            icon={<LogOut size={14} />}
            label="Log Out"
            onClick={() => {
              onLogout?.()
              setIsOpen(false)
            }}
            variant="danger"
          />
        </div>
      </div>

      {isRedeemConfirmOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <button
            type="button"
            className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
            aria-label="Fermer"
            onClick={() => setIsRedeemConfirmOpen(false)}
          />
          <div className="relative w-[min(92vw,420px)] rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-2xl">
            <h3 className="text-base font-bold text-base-content">Confirmer l'échange ?</h3>
            <p className="mt-2 text-sm text-base-content/70">
              Tu vas échanger <strong>100 Love Coins</strong> contre <strong>1 ticket événement</strong>.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                className="rounded-xl border border-base-300 px-4 py-2 text-sm font-semibold text-base-content/70 hover:bg-base-200"
                onClick={() => setIsRedeemConfirmOpen(false)}
                disabled={isRedeeming}
              >
                Non
              </button>
              <button
                type="button"
                className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-content hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                onClick={executeRedeem}
                disabled={isRedeeming}
              >
                {isRedeeming ? 'Échange...' : 'Oui'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
