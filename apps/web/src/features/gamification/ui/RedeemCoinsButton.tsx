import type { ReactNode } from 'react'

import { useRedeemCoins } from '../hooks/useRedeemCoins'
import type { WalletDto } from '../model/types'

export type RedeemCoinsButtonProps = {
  wallet: WalletDto | null
  onRedeemed?: (wallet: WalletDto) => void
  onError?: (message: string) => void
  children?: ReactNode
  className?: string
  disabled?: boolean
  confirm?: boolean
}

export function RedeemCoinsButton({
  wallet,
  onRedeemed,
  onError,
  children,
  className = '',
  disabled = false,
  confirm = false,
}: RedeemCoinsButtonProps) {
  const redeemState = useRedeemCoins({ onSuccess: onRedeemed, onError })
  const canRedeem = Boolean(wallet?.canRedeemTicket)
  const isDisabled = disabled || redeemState.isRedeeming || !canRedeem
  const coinsPerTicket = wallet?.coinsPerTicket

  const helperText = wallet
    ? wallet.canRedeemTicket
      ? `Échanger ${wallet.coinsPerTicket} Love Coins contre 1 Ticket Violet.`
      : `Il manque ${wallet.nextTicketCoinsRemaining} Love Coins.`
    : 'Wallet indisponible.'

  const handleClick = async () => {
    if (isDisabled) return

    if (confirm && coinsPerTicket) {
      const accepted = window.confirm(`Échanger ${coinsPerTicket} Love Coins contre 1 Ticket Violet ?`)
      if (!accepted) return
    }

    await redeemState.redeem()
  }

  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-primary-content transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-55 ${className}`}
      disabled={isDisabled}
      title={helperText}
      aria-busy={redeemState.isRedeeming}
      onClick={() => void handleClick()}
    >
      {redeemState.isRedeeming ? 'Échange…' : children ?? (coinsPerTicket ? `Échanger ${coinsPerTicket} Love Coins` : 'Échanger mes Love Coins')}
    </button>
  )
}

export default RedeemCoinsButton
