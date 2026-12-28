import { useEffect, useRef } from 'react'
import { ArrowRight, X } from 'lucide-react'
import { toast } from 'sonner'
import { useRedeemCoins, type WalletDto } from '@features/gamification'
import './dialogs.css'

interface RedeemDialogProps {
  coinsPerTicket: number
  onRedeem: (wallet: WalletDto) => void
  onClose: () => void
}

/** Propose d'échanger des Love Coins contre un Ticket Violet. */
export default function RedeemDialog({ coinsPerTicket, onRedeem, onClose }: RedeemDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { redeem, isRedeeming } = useRedeemCoins({
    onSuccess: nextWallet => {
      toast.success('Ton Ticket Violet est arrivé.')
      onRedeem(nextWallet)
    },
    onError: () => {
      toast.error('L’échange n’a pas marché. Tes Love Coins sont toujours là.')
    },
  })

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={dialogRef}
      className="soft-dialog"
      aria-labelledby="redeem-dialog-title"
      onCancel={event => {
        event.preventDefault()
        if (!isRedeeming) onClose()
      }}
      onClick={event => {
        if (event.target === event.currentTarget && !isRedeeming) onClose()
      }}
    >
      <button type="button" className="soft-dialog__close" aria-label="Fermer" disabled={isRedeeming} onClick={onClose}>
        <X aria-hidden="true" />
      </button>
      <div className="redeem-swap">
        <img src="/love-coin.svg" alt={`${coinsPerTicket} Love Coins`} />
        <ArrowRight aria-hidden="true" />
        <img src="/ticket-paid.svg" alt="Un Ticket Violet" />
      </div>
      <h2 id="redeem-dialog-title">Tu as gagné un Ticket Violet</h2>
      <p className="soft-dialog__text">Échange {coinsPerTicket} Love Coins contre un ticket. Il reste valable tant que tu le gardes.</p>
      <div className="soft-dialog__actions">
        <button
          type="button"
          className="soft-button"
          disabled={isRedeeming}
          onClick={async () => {
            await redeem()
            onClose()
          }}
        >
          {isRedeeming ? 'J’échange…' : 'Échanger mes Love Coins'}
        </button>
        <button type="button" autoFocus className="soft-button soft-button--outline" disabled={isRedeeming} onClick={onClose}>
          Les garder pour plus tard
        </button>
      </div>
    </dialog>
  )
}
