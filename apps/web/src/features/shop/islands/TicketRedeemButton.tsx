import { useRef } from 'react'
import { toast } from 'sonner'
import { AuthGateProvider } from '@features/auth'
import { useRedeemCoins, useWallet } from '@features/gamification'

/** Échange des Love Coins contre un Ticket Violet : actif seulement si le solde le permet. */
const RedeemButton = () => {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const { wallet, status } = useWallet()
  const { isRedeeming, redeem } = useRedeemCoins({
    onSuccess: (nextWallet) => {
      dialogRef.current?.close()
      toast.success(`✨ 1 ticket gagné ! Tu as échangé ${nextWallet.coinsPerTicket} Love Coins.`)
    },
    onError: (message) => {
      toast.error(message || 'Impossible d’échanger tes Love Coins pour le moment.')
    },
  })

  const disabled = status !== 'ready' || !wallet?.canRedeemTicket || isRedeeming
  let hint = 'Le bouton s’active quand ton solde le permet.'
  if (status === 'unauth') hint = 'Connecte-toi pour voir ton solde Love Coins.'
  else if (wallet?.canRedeemTicket) hint = `Échanger ${wallet.coinsPerTicket} Love Coins contre 1 Ticket Violet.`
  else if (wallet) hint = `Il manque ${wallet.nextTicketCoinsRemaining} Love Coins pour obtenir 1 Ticket Violet.`

  return (
    <>
      <button
        type="button"
        className="soft-button soft-button--outline"
        aria-describedby="love-coins-aide"
        onClick={() => dialogRef.current?.showModal()}
        disabled={disabled}
      >
        {isRedeeming ? 'Échange…' : 'Utiliser mes Love Coins'}
      </button>
      <p id="love-coins-aide" className="ticket-hint" aria-live="polite">{hint}</p>

      <dialog
        ref={dialogRef}
        className="ticket-dialog"
        aria-labelledby="echange-titre"
        onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      >
        <div>
          <h2 id="echange-titre">Confirmer l’échange&nbsp;?</h2>
          <p>
            Tu vas échanger <strong>{wallet?.coinsPerTicket} Love Coins</strong> contre <strong>1 Ticket Violet</strong>.
          </p>
          <div className="soft-actions">
            <button type="button" className="soft-button soft-button--small" onClick={() => void redeem()} disabled={isRedeeming}>
              {isRedeeming ? 'Échange…' : 'Oui'}
            </button>
            <button type="button" className="soft-button soft-button--outline soft-button--small" onClick={() => dialogRef.current?.close()} disabled={isRedeeming}>
              Non
            </button>
          </div>
        </div>
      </dialog>
    </>
  )
}

export const TicketRedeemButton = () => (
  <AuthGateProvider>
    <RedeemButton />
  </AuthGateProvider>
)
