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
import { authClient } from '@/lib/auth-client'
import { buildAuthAvatarSeed, buildAuthAvatarUrl, resolveAuthAvatarUrl } from './avatar.utils'
import type { AuthSettingsViewProps } from './auth-ui.types'

const settingsInputGlowClass =
  'input input-bordered h-11 w-full rounded-xl border border-primary/30 bg-base-100 text-base-content shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_0_0_3px_rgba(217,127,149,0.10),0_10px_30px_-18px_rgba(217,127,149,0.45)] transition-all duration-200 placeholder:text-base-content/50 hover:border-primary/40 hover:shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_0_0_3px_rgba(217,127,149,0.14),0_12px_32px_-18px_rgba(217,127,149,0.5)] focus:border-primary/60 focus:shadow-[0_0_0_1px_rgba(255,255,255,0.1),0_0_0_4px_rgba(217,127,149,0.20),0_14px_34px_-18px_rgba(217,127,149,0.6)] focus:outline-none focus-visible:ring-0'

const accountCardClassNames = {
  cards: 'grid gap-4 [&>*:first-child]:hidden',
  card: {
    ...authSettingsCardsClassNames.card,
    base: 'overflow-hidden rounded-2xl border border-base-200/70 bg-base-100 shadow-none gap-3',
    header: 'grid gap-1 px-5 pt-5',
    description: 'text-xs text-base-content/55',
    instructions: '!text-[10px] md:!text-[10px] leading-tight text-base-content/40',
    content: 'grid gap-2 px-5 pb-0',
    footer: 'flex flex-wrap items-start gap-1 border-t border-base-200/70 px-5 !py-1',
    cell: 'rounded-xl border border-base-200/70 bg-base-200/35 p-3',
    input: settingsInputGlowClass,
    avatar: {
      base: 'h-24 w-24 overflow-hidden rounded-xl ring-1 ring-base-200/80',
      image: 'h-full w-full object-cover',
      fallback: 'h-full w-full rounded-xl bg-base-200 text-base-content/60',
      fallbackIcon: 'h-7 w-7',
    },
    button:
      'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-none transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    primaryButton:
      'btn h-10 rounded-xl border-0 bg-primary text-primary-content shadow-none transition-transform duration-200 hover:-translate-y-0.5 hover:bg-primary/90',
    secondaryButton: 'btn h-10 rounded-xl border border-base-200 bg-base-100 text-base-content hover:bg-base-200/70',
    outlineButton: 'btn h-10 rounded-xl border border-base-200 bg-base-100 text-base-content hover:bg-base-200/70',
  },
} as const

const securityCardClassNames = {
  cards: 'grid gap-4',
  card: {
    ...authSettingsCardsClassNames.card,
    base: 'overflow-hidden rounded-2xl border border-base-200/70 bg-base-100 shadow-none gap-3',
    header: 'grid gap-1 px-5 pt-5',
    description: 'text-xs text-base-content/55',
    instructions: '!text-[10px] md:!text-[10px] leading-tight text-base-content/40',
    content: 'grid gap-2 px-5 pb-0',
    footer: 'flex flex-wrap items-start gap-1 border-t border-base-200/70 px-5 !py-1',
    cell: 'rounded-xl border border-base-200/70 bg-base-200/35 p-3',
    input: settingsInputGlowClass,
    destructiveButton: 'btn btn-error btn-sm border-0 text-error-content hover:bg-error/90',
  },
} as const

const MAX_AVATAR_INPUT_BYTES = 10 * 1024 * 1024 // 10 MB hard limit
const MAX_GIF_INPUT_BYTES = 4 * 1024 * 1024 // keep GIF lightweight while preserving animation
const MAX_AVATAR_DIMENSION = 1024
const AVATAR_WEBP_QUALITY = 0.82

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () => reject(new Error('read_failed'))
    reader.readAsDataURL(file)
  })
}

function loadImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image_decode_failed'))
    img.src = dataUrl
  })
}

async function optimizeAvatarForUpload(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('invalid_type')
  }

  if (file.size > MAX_AVATAR_INPUT_BYTES) {
    throw new Error('too_large_hard')
  }

  // Keep GIF as-is to preserve animation.
  if (file.type === 'image/gif') {
    if (file.size > MAX_GIF_INPUT_BYTES) {
      throw new Error('gif_too_large')
    }
    return readFileAsDataURL(file)
  }

  const sourceDataUrl = await readFileAsDataURL(file)
  const image = await loadImage(sourceDataUrl)

  const longestSide = Math.max(image.width, image.height)
  const scale = longestSide > MAX_AVATAR_DIMENSION ? MAX_AVATAR_DIMENSION / longestSide : 1

  const width = Math.max(1, Math.round(image.width * scale))
  const height = Math.max(1, Math.round(image.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return sourceDataUrl
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, width, height)

  const webp = canvas.toDataURL('image/webp', AVATAR_WEBP_QUALITY)
  if (!webp || webp === 'data:,') {
    return sourceDataUrl
  }

  return webp
}

export default function AuthSettingsView({
  className,
  fallback,
  withProvider = true,
}: AuthSettingsViewProps) {
  const [wallet, setWallet] = useState<{ freeBalance: number; paidBalance: number; coinBalance: number } | null>(null)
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
        const res = await fetch('/api/me/wallet', { credentials: 'include' })
        if (res.ok && mounted) {
          const payload = (await res.json()) as {
            data?: { freeBalance?: number; paidBalance?: number; coinBalance?: number }
          }
          setWallet({
            freeBalance: payload?.data?.freeBalance ?? 0,
            paidBalance: payload?.data?.paidBalance ?? 0,
            coinBalance: payload?.data?.coinBalance ?? 0,
          })
        }
        if (mounted) await loadSessionProfile()
      } catch {
        if (mounted) setWallet(null)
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
          <div className="grid gap-4 lg:grid-cols-12 lg:items-start xl:grid-cols-[25%_35%_40%]">
            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-3 sm:p-4 lg:col-span-8 xl:col-span-1">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-base-content/60">Compte</h3>

              <div className="mb-4 rounded-2xl border border-base-200/70 bg-base-100 p-4 sm:p-5">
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

                <div className="grid gap-4 xl:grid-cols-1 2xl:grid-cols-[96px_minmax(0,1fr)] 2xl:items-center">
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
                    <p className="mt-1 text-sm text-base-content/60">JPG, PNG, GIF ou WebP</p>
                    <div className="mt-4 grid grid-cols-2 gap-2">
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

              <AccountSettingsCards
                classNames={accountCardClassNames}
                localization={authViewLocalization}
              />
            </section>

            <aside className="space-y-4 lg:col-span-4 xl:col-span-1">
              <section className="rounded-2xl border border-base-300/80 bg-base-100 p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-base-content/60">Wallet</h3>
                {wallet ? (
                  <>
                    <div className="mt-3 grid gap-2">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-xl border border-base-200/70 bg-base-100 px-3 py-2.5">
                          <div className="flex items-center gap-3">
                            <p className="text-3xl font-bold leading-none text-base-content">{wallet.freeBalance}</p>
                            <img src="/ticket-free.svg" alt="Ticket gratuit" className="h-14 w-14" />
                          </div>
                          <p className="mt-1 text-xs text-base-content/55">Expire le {freeTicketExpiryLabel}</p>
                        </div>
                        <div className="rounded-xl border border-base-200/70 bg-base-100 px-3 py-2.5">
                          <div className="flex items-center gap-3">
                            <p className="text-3xl font-bold leading-none text-base-content">{wallet.paidBalance}</p>
                            <img src="/ticket-paid.svg" alt="Ticket payant" className="h-14 w-14" />
                          </div>
                          <p className="mt-1 text-xs text-base-content/55">Permanent</p>
                        </div>
                      </div>
                      <div className="rounded-xl border border-base-200/70 bg-base-100 px-3 py-2.5">
                        <div className="flex items-center gap-3">
                          <p className="text-3xl font-bold leading-none text-base-content">{wallet.coinBalance}</p>
                          <img src="/love-coin.svg" alt="Love Coin" className="h-10 w-10" />
                        </div>
                      </div>
                    </div>

                    <ul className="mt-3 grid gap-1.5 text-xs text-base-content/65">
                      <li className="flex items-start gap-2">
                        <img src="/ticket-free.svg" alt="Ticket rose gratuit" className="mt-0.5 h-4 w-4" />
                        <span>1 ticket rose est offert au debut de chaque mois a tous les comptes.</span>
                      </li>
                      <li className="flex items-start gap-2">
                        <img src="/ticket-paid.svg" alt="Ticket payant" className="mt-0.5 h-4 w-4" />
                        <span>
                          Un ticket payant peut s'acheter sur la{' '}
                          <a href="/shop/ticket-violet" className="underline decoration-base-content/30 underline-offset-2 hover:text-base-content">
                            boutique (Ticket Violet)
                          </a>{' '}
                          (en € ou en Love Coins).
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <img src="/love-coin.svg" alt="Love Coin" className="mt-0.5 h-4 w-4" />
                        <span>
                          Un Love Coin est une monnaie du site. Les Love Coins peuvent s'obtenir de plusieurs facons ({' '}
                          <a href="/blog/love-coins" className="underline decoration-base-content/30 underline-offset-2 hover:text-base-content">
                            en savoir plus
                          </a>
                          ).
                        </span>
                      </li>
                    </ul>
                  </>
                ) : (
                  <p className="mt-2 text-xs text-base-content/60">Chargement du wallet...</p>
                )}
              </section>

            </aside>

            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-3 sm:p-4 lg:col-span-8 xl:col-span-1">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-base-content/60">Securite</h3>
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
