import type { WalletDto } from '../model/types'

export type WalletSummaryProps = {
  wallet: WalletDto | null
  status?: 'idle' | 'loading' | 'ready' | 'unauth' | 'error'
  error?: string | null
  compact?: boolean
  className?: string
}

function BalanceItem({ icon, label, value, compact = false }: { icon: string; label: string; value: number | string; compact?: boolean }) {
  return (
    <div className={compact
      ? "flex min-w-0 items-center gap-3 rounded-2xl bg-base-200/45 px-3 py-3"
      : "flex min-w-0 items-center gap-2 rounded-2xl border border-base-content/10 bg-base-200/55 px-3 py-2"}
    >
      <img src={icon} alt="" aria-hidden="true" className={compact ? "h-8 w-8 shrink-0" : "h-5 w-5 shrink-0"} />
      <div className="min-w-0">
        <p className={compact ? "truncate text-xs font-bold text-base-content/80" : "truncate text-[11px] font-semibold text-base-content/75"}>{label}</p>
        <p className={compact ? "text-2xl font-black tabular-nums leading-none text-base-content" : "text-sm font-black tabular-nums text-base-content"}>{value}</p>
      </div>
    </div>
  )
}

export function WalletSummary({ wallet, status = 'idle', error, compact = false, className = '' }: WalletSummaryProps) {
  if (status === 'loading' || status === 'idle') {
    return (
      <div className={`rounded-2xl border border-base-300/70 bg-base-100/70 p-4 text-sm text-base-content/60 ${className}`}>
        Chargement du wallet…
      </div>
    )
  }

  if (status === 'unauth') {
    return (
      <div className={`rounded-2xl border border-base-300/70 bg-base-100/70 p-4 text-sm text-base-content/60 ${className}`}>
        Connecte-toi pour voir tes tickets et Love Coins.
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className={`rounded-2xl border border-error/30 bg-error/10 p-4 text-sm text-error ${className}`}>
        {error ?? 'Impossible de charger le wallet.'}
      </div>
    )
  }

  if (!wallet) return null

  const remainingLabel = wallet.canRedeemTicket
    ? 'Tu peux échanger tes Love Coins.'
    : `Encore ${wallet.nextTicketCoinsRemaining} Love Coins avant le prochain Ticket Violet.`

  return (
    <section className={`rounded-3xl border border-base-300/70 bg-base-100 p-4 ${className}`} aria-label="Résumé du wallet gamification">
      <div className={compact ? 'grid grid-cols-3 gap-2' : 'grid gap-2 sm:grid-cols-3'}>
        <BalanceItem icon="/ticket-free.svg" label="Tickets Rose" value={wallet.freeBalance} compact={compact} />
        <BalanceItem icon="/ticket-paid.svg" label="Tickets Violet" value={wallet.paidBalance} compact={compact} />
        <BalanceItem icon="/love-coin.svg" label="Love Coins" value={wallet.coinBalance} compact={compact} />
      </div>

      {!compact && (
        <p className="mt-3 text-xs leading-relaxed text-base-content/60">
          {remainingLabel} Règle actuelle : {wallet.coinsPerTicket} Love Coins pour 1 Ticket Violet.
        </p>
      )}
    </section>
  )
}

export default WalletSummary
