import { AccountSettingsCards, SecuritySettingsCards } from '@daveyplate/better-auth-ui'
import { useEffect, useRef, useState } from 'react'
import { Upload, Trash2 } from 'lucide-react'

import AuthProviderBridge from './AuthProviderBridge'
import AuthRedirectToSignIn from './AuthRedirectToSignIn'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import { authSettingsCardsClassNames } from './auth-ui.theme'
import './auth-settings-layout.css'
import { useWallet, WalletSummary } from '@features/gamification'
import { authClient } from '@/lib/auth-client'
import { buildAuthAvatarSeed, buildAuthAvatarUrl, optimizeAvatarForUpload, resolveAuthAvatarUrl } from './avatar.utils'
import type { AuthSettingsViewProps } from './auth-ui.types'

const settingsInputGlowClass =
  'input input-bordered h-11 w-full rounded-xl border border-primary/30 bg-base-100 text-base-content shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_0_0_3px_rgba(217,127,149,0.10),0_10px_30px_-18px_rgba(217,127,149,0.45)] transition-all duration-200 placeholder:text-base-content/50 hover:border-primary/40 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_0_3px_rgba(217,127,149,0.14),0_12px_32px_-18px_rgba(217,127,149,0.5)] focus:border-primary/60 focus:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_0_0_4px_rgba(217,127,149,0.20),0_14px_34px_-18px_rgba(217,127,149,0.6)] focus:outline-none focus-visible:ring-0'

const accountCardClassNames = {
  cards: 'grid gap-3 [&>*:first-child]:hidden',
  card: {
    ...authSettingsCardsClassNames.card,
    base: 'overflow-hidden rounded-2xl border border-base-content/10 bg-base-200/35 shadow-none gap-3',
    header: 'grid gap-1 px-4 pt-4',
    description: 'text-xs font-medium text-base-content/75',
    instructions: '!text-[10px] md:!text-[10px] leading-tight text-base-content/65',
    content: 'grid gap-2 px-4 pb-0',
    footer: 'flex flex-wrap items-start gap-1 border-t border-base-content/10 px-4 !py-2',
    cell: 'rounded-xl border border-base-content/10 bg-base-100/55 p-3',
    input: settingsInputGlowClass,
    avatar: {
      base: 'h-24 w-24 overflow-hidden rounded-xl ring-1 ring-base-content/15',
      image: 'h-full w-full object-cover',
      fallback: 'h-full w-full rounded-xl bg-base-200 text-base-content/75',
      fallbackIcon: 'h-7 w-7',
    },
    button:
      'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-none transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    primaryButton:
      'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-none transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    secondaryButton: 'btn h-10 rounded-xl border border-base-content/15 bg-base-100 text-base-content hover:bg-base-200/70',
    outlineButton: 'btn h-10 rounded-xl border border-base-content/15 bg-base-100 text-base-content hover:bg-base-200/70',
  },
} as const

const securityCardClassNames = {
  cards: 'grid gap-3',
  card: {
    ...authSettingsCardsClassNames.card,
    base: 'overflow-hidden rounded-2xl border border-base-content/10 bg-base-200/35 shadow-none gap-3',
    header: 'grid gap-1 px-4 pt-4',
    description: 'text-xs font-medium text-base-content/75',
    instructions: '!text-[10px] md:!text-[10px] leading-tight text-base-content/65',
    content: 'grid gap-2 px-4 pb-0',
    footer: 'flex flex-wrap items-start gap-1 border-t border-base-content/10 px-4 !py-2',
    cell: 'rounded-xl border border-base-content/10 bg-base-100/55 p-3',
    input: settingsInputGlowClass,
    destructiveButton: 'btn btn-error btn-sm border-0 text-error-content hover:bg-error/90',
  },
} as const

export default function AuthSettingsView({
  className,
  fallback,
  withProvider = true,
}: AuthSettingsViewProps) {
  const { wallet, status: walletStatus, error: walletError } = useWallet()
  const [profile, setProfile] = useState<{ name: string; email: string; image?: string; avatarUrl?: string; id?: string } | null>(null)

  const freeTicketExpiryLabel = (() => {
    const now = new Date()
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: '2-digit' }).format(monthEnd)
  })()
  const [avatarError, setAvatarError] = useState<string | null>(null)
  const [isAvatarLoading, setIsAvatarLoading] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const settingsRootRef = useRef<HTMLDivElement>(null)

  async function loadSessionProfile() {
    const sessionResult = await authClient.getSession()
    const payload =
      sessionResult && typeof sessionResult === 'object' && 'data' in sessionResult
        ? (sessionResult as { data?: { user?: Record<string, unknown> } }).data
        : (sessionResult as { user?: Record<string, unknown> } | null)

    const u = payload?.user
    if (!u) {
      setProfile(null)
      return
    }

    setProfile({
      id: typeof u.id === 'string' ? u.id : undefined,
      name: typeof u.name === 'string' ? u.name : 'Utilisateur',
      email: typeof u.email === 'string' ? u.email : '',
      image: typeof u.image === 'string' ? u.image : undefined,
      avatarUrl: typeof u.avatarUrl === 'string' ? u.avatarUrl : undefined,
    })
  }

  useEffect(() => {
    let mounted = true

    async function loadState() {
      try {
        if (mounted) await loadSessionProfile()
      } catch {
        if (mounted) setProfile(null)
      }
    }

    void loadState()

    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const root = settingsRootRef.current
    if (!root) return

    const linkLabels = new Set(['link', 'lier'])
    const unlinkLabels = new Set(['unlink', 'retirer le lien', 'delier'])

    const hideRedundantProviderLinkRows = () => {
      const cards = Array.from(root.querySelectorAll('[data-slot="card"]')) as HTMLElement[]
      for (const card of cards) {
        if (!card.textContent?.toLowerCase().includes('comptes connectés')) continue

        const buttons = Array.from(card.querySelectorAll('[data-slot="button"]')) as HTMLButtonElement[]
        const hasUnlink = buttons.some(btn => unlinkLabels.has(btn.textContent?.trim().toLowerCase() ?? ''))

        for (const button of buttons) {
          const label = button.textContent?.trim().toLowerCase() ?? ''
          if (!linkLabels.has(label)) continue
          const row = button.closest('[data-slot="card"]') as HTMLElement | null
          if (!row || row === card) continue

          // Hide redundant Link row only if at least one account is already connected.
          row.style.display = hasUnlink ? 'none' : ''
        }
      }
    }

    hideRedundantProviderLinkRows()

    const observer = new MutationObserver(() => hideRedundantProviderLinkRows())
    observer.observe(root, { childList: true, subtree: true })

    return () => observer.disconnect()
  }, [])

  function openAvatarPicker() {
    avatarInputRef.current?.click()
  }

  async function uploadAvatar(file: File) {
    setAvatarError(null)
    setIsAvatarLoading(true)

    try {
      const image = await optimizeAvatarForUpload(file)

      const maybeUpdateUser = (authClient as unknown as { updateUser?: (data: { image: string | null }) => Promise<{ error?: unknown }> }).updateUser

      if (maybeUpdateUser) {
        const result = await maybeUpdateUser({ image })
        if (result?.error) throw new Error('update_failed')
      } else {
        const res = await fetch('/api/me', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image }),
        })
        if (!res.ok) throw new Error('update_failed')
      }

      await loadSessionProfile()
    } catch (error) {
      if (error instanceof Error && error.message === 'too_large_hard') {
        setAvatarError('Image trop lourde (max 10 Mo).')
      } else if (error instanceof Error && error.message === 'gif_too_large') {
        setAvatarError('GIF trop lourd (max 4 Mo pour conserver l\'animation).')
      } else if (error instanceof Error && error.message === 'invalid_type') {
        setAvatarError('Format non supporte. Utilise JPG, PNG, GIF ou WebP.')
      } else {
        setAvatarError("Impossible d'importer l'image pour le moment.")
      }
    } finally {
      setIsAvatarLoading(false)
    }
  }

  async function deleteAvatar() {
    setAvatarError(null)
    setIsAvatarLoading(true)

    const fallbackAvatar = buildAuthAvatarUrl(
      buildAuthAvatarSeed({
        id: profile?.id,
        name: profile?.name,
        email: profile?.email,
      }),
    )

    try {
      const maybeUpdateUser = (authClient as unknown as { updateUser?: (data: { image: string }) => Promise<{ error?: unknown }> }).updateUser
      if (maybeUpdateUser) {
        const result = await maybeUpdateUser({ image: fallbackAvatar })
        if (result?.error) throw new Error('delete_failed')
      } else {
        const res = await fetch('/api/me', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: fallbackAvatar }),
        })
        if (!res.ok) throw new Error('delete_failed')
      }
      await loadSessionProfile()
    } catch {
      setAvatarError('Impossible de supprimer la photo pour le moment.')
    } finally {
      setIsAvatarLoading(false)
    }
  }

  const content = (
    <AuthUiErrorBoundary
      fallback={
        fallback ?? (
          <AuthUiFallback
            title="Parametres indisponibles"
            description="Le panneau de gestion du compte n'a pas pu etre charge."
            action={
              <a className="btn btn-primary btn-sm" href="/auth/signin">
                Revenir a la connexion
              </a>
            }
          />
        )
      }
    >
      <div ref={settingsRootRef} className={className ?? 'mx-auto w-full max-w-none'}>
        <AuthSignedIn withProvider={false}>
          <div className="auth-settings-layout">
            <section className="auth-settings-main rounded-2xl border border-transparent bg-transparent p-0">
              <h3 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-base-content">Compte</h3>

              <div className="mb-3 grid gap-3 md:grid-cols-3">
                <div className="rounded-2xl border border-base-content/10 bg-base-200/35 p-4 sm:p-5 md:col-span-1">
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/gif,image/webp"
                    className="hidden"
                    onChange={event => {
                      const file = event.target.files?.[0]
                      if (file) void uploadAvatar(file)
                      event.currentTarget.value = ''
                    }}
                  />

                  <div className="grid gap-4">
                    <button
                      type="button"
                      onClick={openAvatarPicker}
                      disabled={isAvatarLoading}
                      className="group h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-base-200/80 bg-base-200/40 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
                      title="Importer une photo"
                    >
                      <img
                        src={resolveAuthAvatarUrl({
                          id: profile?.id,
                          name: profile?.name,
                          email: profile?.email,
                          image: profile?.image,
                          avatarUrl: profile?.avatarUrl,
                        })}
                        alt="Photo de profil"
                        className="h-full w-full object-cover"
                      />
                    </button>

                    <div className="min-w-0">
                      <h4 className="text-xl font-bold leading-tight text-base-content">Photo de profil</h4>
                      <p className="mt-1 text-sm font-medium text-base-content/75">JPG, PNG, GIF ou WebP</p>
                      <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-1">
                        <button
                          type="button"
                          onClick={openAvatarPicker}
                          disabled={isAvatarLoading}
                          className="btn h-11 w-full justify-center rounded-xl border-0 bg-primary px-3 text-primary-content hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Upload size={16} />
                          {isAvatarLoading ? 'Import...' : 'Importer'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteAvatar()}
                          disabled={isAvatarLoading}
                          className="btn h-11 w-full justify-center rounded-xl border border-error/35 bg-error/10 px-3 font-semibold text-error hover:bg-error/15 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          <Trash2 strokeWidth={2.25} className="!h-4 !w-4 shrink-0" />
                          Supprimer
                        </button>
                      </div>
                      {avatarError && <p className="mt-2 text-xs font-medium text-error">{avatarError}</p>}
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <section className="rounded-2xl border border-base-content/10 bg-base-100 p-4 shadow-sm shadow-base-content/5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xs font-black uppercase tracking-wide text-base-content">Wallet</h3>
                  <a href="/shop/ticket-violet" className="text-xs font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary/80">
                    Acheter un ticket
                  </a>
                </div>

                <WalletSummary
                  wallet={wallet}
                  status={walletStatus}
                  error={walletError}
                  compact={true}
                  className="mt-3 border-0 bg-transparent p-0 shadow-none"
                />

                {wallet && (
                  <ul className="mt-4 grid gap-2 text-xs font-medium leading-relaxed text-base-content/78">
                    <li className="flex items-start gap-2">
                      <img src="/ticket-free.svg" alt="" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>Ticket Rose offert chaque mois, expire le {freeTicketExpiryLabel}.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <img src="/ticket-paid.svg" alt="" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        Ticket Violet permanent, disponible sur la{' '}
                        <a href="/shop/ticket-violet" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary/80">
                          boutique
                        </a>
                        .
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <img src="/love-coin.svg" alt="" aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>
                        Love Coins utilisables pour obtenir des Tickets Violet ({' '}
                        <a href="/blog/love-coins" className="font-semibold text-primary underline decoration-primary/40 underline-offset-4 hover:text-primary/80">
                          en savoir plus
                        </a>
                        ).
                      </span>
                    </li>
                  </ul>
                )}
                  </section>
                </div>
              </div>

              <AccountSettingsCards
                classNames={accountCardClassNames}
                localization={authViewLocalization}
              />
            </section>

            <aside className="auth-settings-side space-y-4">
              <section className="rounded-2xl border border-base-content/10 bg-base-100 p-4 shadow-sm shadow-base-content/5">
                <h3 className="text-xs font-black uppercase tracking-wide text-base-content">Profil public</h3>
                <p className="mt-2 text-sm font-medium leading-relaxed text-base-content/80">
                  Ta page publique se gère dans un espace dédié, séparé des réglages du compte.
                </p>
                <a className="btn mt-4 h-10 rounded-xl border-0 bg-primary text-primary-content hover:bg-primary/90" href="/auth/profile">
                  Gérer mon profil public
                </a>
              </section>


            </aside>

            <section className="auth-settings-main rounded-2xl border border-transparent bg-transparent p-0">
              <h3 className="mb-3 text-xs font-black uppercase tracking-[0.18em] text-base-content">Sécurité</h3>
              <SecuritySettingsCards
                classNames={securityCardClassNames}
                localization={authViewLocalization}
              />
            </section>
          </div>
        </AuthSignedIn>

        <AuthSignedOut withProvider={false}>
          <div className="rounded-xl border border-base-300/80 bg-base-100 p-4 text-sm text-base-content/70">
            Redirection vers la page de connexion...
          </div>
          <AuthRedirectToSignIn withProvider={false} />
        </AuthSignedOut>
      </div>
    </AuthUiErrorBoundary>
  )

  if (!withProvider) {
    return content
  }

  return <AuthProviderBridge>{content}</AuthProviderBridge>
}
