import { useEffect } from 'react'
import { toast } from 'sonner'
import { useRedeemCoins, type WalletDto } from '@features/gamification'

interface RedeemDialogProps {
  coinsPerTicket: number
  onRedeem: (wallet: WalletDto) => void
  onClose: () => void
}

/** Confirme l'échange de Love Coins contre un ticket événement. */
export default function RedeemDialog({ coinsPerTicket, onRedeem, onClose }: RedeemDialogProps) {
  const { redeem, isRedeeming } = useRedeemCoins({
    onSuccess: nextWallet => {
      toast.success(`✨ 1 ticket gagné ! Tu as échangé ${nextWallet.coinsPerTicket} Love Coins.`)
      onRedeem(nextWallet)
    },
    onError: message => {
      toast.error(message || "Échec de l'échange")
    },
  })

  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/35 backdrop-blur-[1px]"
        aria-label="Fermer"
        tabIndex={-1}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="redeem-dialog-title"
        className="relative w-[min(92vw,420px)] rounded-2xl border border-base-300/70 bg-base-100 p-5 shadow-2xl"
      >
        <h3 id="redeem-dialog-title" className="text-base font-bold text-base-content">
          Confirmer l'échange ?
        </h3>
        <p className="mt-2 text-sm text-base-content/70">
          Tu vas échanger <strong>{coinsPerTicket} Love Coins</strong> contre <strong>1 ticket événement</strong>.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            autoFocus
            className="rounded-xl border border-base-300 px-4 py-2 text-sm font-semibold text-base-content/70 hover:bg-base-200"
            onClick={onClose}
            disabled={isRedeeming}
          >
            Non
          </button>
          <button
            type="button"
            className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-content hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            onClick={async () => {
              await redeem()
              onClose()
            }}
            disabled={isRedeeming}
          >
            {isRedeeming ? 'Échange...' : 'Oui'}
          </button>
        </div>
      </div>
    </div>
  )
}
