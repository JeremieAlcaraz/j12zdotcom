import { AccountSettingsCards, SecuritySettingsCards } from '@daveyplate/better-auth-ui'
import { useEffect, useState } from 'react'
import { Coins, Ticket } from 'lucide-react'

import AuthProviderBridge from './AuthProviderBridge'
import AuthRedirectToSignIn from './AuthRedirectToSignIn'
import AuthSignedIn from './AuthSignedIn'
import AuthSignedOut from './AuthSignedOut'
import { AuthUiErrorBoundary } from './AuthUiErrorBoundary'
import AuthUiFallback from './AuthUiFallback'
import { authViewLocalization } from './auth-ui.localization'
import type { AuthSettingsViewProps } from './auth-ui.types'

const securityCardClassNames = {
  card: {
    destructiveButton: 'btn btn-error btn-sm border-0 text-error-content hover:bg-error/90',
  },
} as const

export default function AuthSettingsView({
  className,
  fallback,
  withProvider = true,
}: AuthSettingsViewProps) {
  const [wallet, setWallet] = useState<{ freeBalance: number; paidBalance: number; coinBalance: number } | null>(null)

  useEffect(() => {
    let mounted = true

    async function loadWallet() {
      try {
        const res = await fetch('/api/me/wallet', { credentials: 'include' })
        if (!res.ok || !mounted) return
        const payload = (await res.json()) as {
          data?: { freeBalance?: number; paidBalance?: number; coinBalance?: number }
        }
        if (!mounted) return
        setWallet({
          freeBalance: payload?.data?.freeBalance ?? 0,
          paidBalance: payload?.data?.paidBalance ?? 0,
          coinBalance: payload?.data?.coinBalance ?? 0,
        })
      } catch {
        if (mounted) setWallet(null)
      }
    }

    void loadWallet()

    return () => {
      mounted = false
    }
  }, [])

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
      <div className={className ?? 'mx-auto w-full max-w-3xl'}>
        <AuthSignedIn withProvider={false}>
          <div className="grid gap-4 lg:grid-cols-12">
            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-3 sm:p-4 lg:col-span-8">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-base-content/60">Compte</h3>
              <AccountSettingsCards localization={authViewLocalization} />
            </section>

            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-4 lg:col-span-4">
              <h3 className="text-sm font-bold text-base-content">Wallet</h3>
              {wallet ? (
                <>
                  <p className="mt-1 text-xs text-base-content/60">
                    Tickets disponibles : <strong>{wallet.freeBalance + wallet.paidBalance}</strong>
                  </p>
                  <div className="mt-3 grid gap-2">
                    <div className="rounded-xl bg-base-200/70 p-3">
                      <p className="flex items-center gap-1 text-[11px] text-base-content/60">
                        <Ticket size={12} /> Gratuits mensuels
                      </p>
                      <p className="mt-1 text-base font-bold text-base-content">{wallet.freeBalance}</p>
                      <p className="text-[10px] text-base-content/50">Expirent chaque mois si non utilises</p>
                    </div>
                    <div className="rounded-xl bg-base-200/70 p-3">
                      <p className="flex items-center gap-1 text-[11px] text-base-content/60">
                        <Ticket size={12} /> Payants / convertis
                      </p>
                      <p className="mt-1 text-base font-bold text-base-content">{wallet.paidBalance}</p>
                      <p className="text-[10px] text-base-content/50">Permanents</p>
                    </div>
                    <div className="rounded-xl bg-base-200/70 p-3">
                      <p className="flex items-center gap-1 text-[11px] text-base-content/60">
                        <Coins size={12} /> Love Coins
                      </p>
                      <p className="mt-1 text-base font-bold text-base-content">{wallet.coinBalance}</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-2 text-xs text-base-content/60">Chargement du wallet...</p>
              )}
            </section>

            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-3 sm:p-4 lg:col-span-8">
              <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-base-content/60">Securite</h3>
              <SecuritySettingsCards
                classNames={securityCardClassNames}
                localization={authViewLocalization}
              />
            </section>

            <section className="rounded-2xl border border-base-300/80 bg-base-100 p-4 lg:col-span-4">
              <h3 className="text-sm font-bold text-base-content">Raccourcis</h3>
              <p className="mt-1 text-xs text-base-content/60">Acces rapide aux actions les plus frequentes.</p>
              <div className="mt-3 flex flex-col gap-2">
                <a href="/events" className="rounded-xl bg-base-200/70 px-3 py-2 text-xs font-semibold text-base-content hover:bg-base-200">
                  Voir les evenements
                </a>
                <a href="/testimonial" className="rounded-xl bg-base-200/70 px-3 py-2 text-xs font-semibold text-base-content hover:bg-base-200">
                  Partager un temoignage
                </a>
                <a href="/shop" className="rounded-xl bg-base-200/70 px-3 py-2 text-xs font-semibold text-base-content hover:bg-base-200">
                  Explorer les offres
                </a>
              </div>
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
