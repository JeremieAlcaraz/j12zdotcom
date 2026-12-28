import { useState } from 'react'

import { LoveCoinsRulesSummary, useWallet } from '@features/gamification'
import AccountRow from './AccountRow'
import RedeemDialog from './RedeemDialog'

function rosePhrase(balance: number): string {
  const now = new Date()
  if (balance > 0) {
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
    return `Offert chaque mois. Celui-ci t’attend jusqu’au ${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(lastDay)}.`
  }
  const nextMonth = new Intl.DateTimeFormat('fr-FR', { month: 'long' }).format(new Date(now.getFullYear(), now.getMonth() + 1, 1))
  return `Offert chaque mois. Le prochain arrive en ${nextMonth}.`
}

/** Tickets Roses, Tickets Violets et Love Coins du membre. */
export default function AccountTickets() {
  const { wallet, setWallet, status } = useWallet()
  const [isRedeemOpen, setIsRedeemOpen] = useState(false)

  return (
    <section className="soft-wrap account-section" aria-labelledby="tickets-titre">
      <h2 id="tickets-titre">Tes tickets</h2>
      {status === 'error' && (
        <p className="account-error" role="alert">Tes tickets ne s’affichent pas pour le moment. Recharge la page dans un instant.</p>
      )}
      <div className="account-tickets" aria-busy={!wallet && status !== 'error'}>
        <div className="account-ticket" data-tone="pale">
          <div className="account-ticket__count"><img src="/ticket-free.svg" alt="" /><b>{wallet?.freeBalance ?? '…'}</b></div>
          <h3>Ticket Rose</h3>
          <p>{wallet ? rosePhrase(wallet.freeBalance) : 'Offert chaque mois.'}</p>
          <a className="soft-link" href="/events">Choisir mon atelier</a>
        </div>
        <div className="account-ticket" data-tone="lilac">
          <div className="account-ticket__count"><img src="/ticket-paid.svg" alt="" /><b>{wallet?.paidBalance ?? '…'}</b></div>
          <h3>Tickets Violets</h3>
          <p>Pour venir plus souvent. Ils restent valables tant que tu les gardes.</p>
          <a className="soft-link" href="/shop/ticket-violet">Voir le Ticket Violet</a>
        </div>
        <div className="account-ticket" data-tone="sun">
          <div className="account-ticket__count"><img src="/love-coin.svg" alt="" /><b>{wallet?.coinBalance ?? '…'}</b></div>
          <h3>Love Coins</h3>
          {wallet?.canRedeemTicket ? (
            <>
              <p>Tu as gagné un Ticket Violet.</p>
              <button type="button" className="soft-button soft-button--small" onClick={() => setIsRedeemOpen(true)}>
                Échanger {wallet.coinsPerTicket} Love Coins
              </button>
            </>
          ) : wallet ? (
            <>
              <p>Encore {wallet.nextTicketCoinsRemaining} pour gagner un Ticket Violet.</p>
              <div className="account-progress" role="img" aria-label={`${wallet.coinBalance} Love Coins sur ${wallet.coinsPerTicket}`}>
                <i style={{ width: `${Math.min(100, (wallet.coinBalance / wallet.coinsPerTicket) * 100)}%` }} />
              </div>
            </>
          ) : (
            <p>Ils se transforment en Tickets Violets.</p>
          )}
        </div>
      </div>
      <div className="account-rows">
        <AccountRow
          title="Gagner des Love Coins"
          description={wallet ? `${wallet.coinsPerTicket} Love Coins = 1 Ticket Violet` : 'Pour obtenir des Tickets Violets'}
          action="Voir comment"
        >
          <LoveCoinsRulesSummary />
          <a className="soft-link" href="/blog/love-coins">En savoir plus sur les Love Coins</a>
        </AccountRow>
      </div>
      {isRedeemOpen && wallet && (
        <RedeemDialog coinsPerTicket={wallet.coinsPerTicket} onRedeem={setWallet} onClose={() => setIsRedeemOpen(false)} />
      )}
    </section>
  )
}
