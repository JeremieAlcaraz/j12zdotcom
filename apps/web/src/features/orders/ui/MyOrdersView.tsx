import { useEffect, useState } from 'react'

import AccountPage from '@features/auth/ui/AccountPage'
import AccountRow from '@features/auth/ui/AccountRow'
import { getMyOrders, getMyReceiptUrl, getMyRefunds, type MyOrder, type MyOrderRefund } from '../api/myOrders'
import { describeOrder, formatAmount, formatDay, formatTime, orderStatus } from '../lib/orderDisplay'
import InvoiceButton from './InvoiceButton'
import './orders.css'

function ReceiptButton({ orderRef }: { orderRef: string }) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'missing' | 'error'>('idle')

  const openReceipt = async () => {
    setStatus('loading')
    // Ouvert pendant le clic : après l'attente, le navigateur bloquerait l'onglet
    const tab = window.open('', '_blank')
    if (tab) tab.opener = null
    try {
      const url = await getMyReceiptUrl(orderRef)
      if (!url) {
        tab?.close()
        setStatus('missing')
        return
      }
      if (tab) tab.location.href = url
      else window.location.assign(url)
      setStatus('idle')
    } catch {
      tab?.close()
      setStatus('error')
    }
  }

  if (status === 'missing') {
    return (
      <p role="status">
        Cette commande n’a pas de reçu en ligne. Si tu en as besoin, <a className="soft-link" href="/contact">écris-moi</a>.
      </p>
    )
  }

  return (
    <>
      <button type="button" className="soft-button soft-button--outline soft-button--small" disabled={status === 'loading'} onClick={() => void openReceipt()}>
        {status === 'loading' ? 'Je cherche ton reçu…' : 'Voir mon reçu'}
      </button>
      {status === 'error' && (
        <p className="account-error" role="alert">
          Ton reçu ne s’ouvre pas pour le moment. Réessaie plus tard, ou <a className="soft-link" href="/contact">écris-moi</a>.
        </p>
      )}
    </>
  )
}

function OrderRow({ order, refund }: { order: MyOrder; refund?: MyOrderRefund }) {
  const { name, image, tone, next } = describeOrder(order, refund)
  const status = orderStatus(order, refund)
  const wasPaid = order.paymentStatus === 'paid'

  return (
    <details className="order">
      <summary>
        <span className="order__picture" data-tone={tone}><img src={image} alt="" /></span>
        <span className="order__name">
          <h3>{name}</h3>
          <span>{formatDay(order.paidAt)}</span>
        </span>
        <span className="order__price">{formatAmount(order.amountCents, order.currency)}</span>
        <span className="account-tag" data-ok={status.isPaid || undefined}>{status.label}</span>
        <span className="soft-link account-toggle"><span>Détails</span><span>Fermer</span></span>
      </summary>
      <div className="order__details">
        <dl>
          <div><dt>{wasPaid ? 'Payée le' : 'Passée le'}</dt><dd>{formatDay(order.paidAt)} à {formatTime(order.paidAt)}</dd></div>
          <div><dt>Avec l’email</dt><dd>{order.customerEmail}</dd></div>
          {refund && <div><dt>Montant remboursé</dt><dd>{formatAmount(refund.refundedCents, order.currency)}</dd></div>}
        </dl>
        {wasPaid && (
          <div className="soft-actions">
            {next && <a className="soft-button soft-button--small" href={next.href}>{next.label}</a>}
            {order.hasInvoice && <InvoiceButton orderRef={order.ref} isRefunded={Boolean(refund)} />}
            {(!order.hasInvoice || refund) && <ReceiptButton orderRef={order.ref} />}
          </div>
        )}
      </div>
    </details>
  )
}

function MyOrders() {
  const [orders, setOrders] = useState<MyOrder[] | null>(null)
  const [refunds, setRefunds] = useState<Record<string, MyOrderRefund>>({})
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let mounted = true
    getMyOrders()
      .then(async loaded => {
        if (!mounted) return
        setOrders(loaded)
        if (loaded.length === 0) return
        // Sans réponse de Stripe, la liste reste telle quelle
        const loadedRefunds = await getMyRefunds().catch(() => ({}))
        if (mounted) setRefunds(loadedRefunds)
      })
      .catch(() => { if (mounted) setHasError(true) })
    return () => { mounted = false }
  }, [])

  if (hasError) {
    return (
      <p className="soft-wrap account-section" role="alert">
        Tes commandes ne s’affichent pas pour le moment. Recharge la page, ou <a className="soft-link" href="/contact">écris-moi</a>.
      </p>
    )
  }
  if (!orders) return <p className="soft-wrap account-section" role="status">Je cherche tes commandes…</p>

  return (
    <>
      <section className="soft-wrap orders" aria-label="Mes commandes">
        {orders.length > 0 ? (
          orders.map(order => <OrderRow key={order.ref} order={order} refund={refunds[order.ref]} />)
        ) : (
          <div className="account-band account-band--large" data-tone="lilac">
            <img src="/covers/pages/sac-chat.svg" alt="Un chat dans un sac de boutique" />
            <div>
              <h2>Ta première commande arrivera ici</h2>
              <p>Tu y retrouveras tes tickets, tes templates et tes reçus.</p>
            </div>
            <a className="soft-button" href="/shop">Voir la boutique</a>
          </div>
        )}
      </section>
      <section className="soft-wrap soft-section" aria-label="Besoin d’aide">
        <div className="account-rows">
          <AccountRow title="Il manque une commande ?" description="Elle a sûrement été payée avec un autre email" action="Voir">
            <p>Écris-moi avec l’email utilisé au paiement. Je la rattache à ton compte.</p>
            <a className="soft-button soft-button--outline" href="/contact">M’écrire</a>
          </AccountRow>
          {orders.length > 0 && (
            <AccountRow title="Une facture pour ton entreprise ?" description="Avec ton nom de société et ton adresse" action="Demander">
              <p>Envoie-moi les informations de ta société. Je te prépare la facture.</p>
              <a className="soft-button soft-button--outline" href="/contact">M’écrire</a>
            </AccountRow>
          )}
        </div>
      </section>
    </>
  )
}

export default function MyOrdersView() {
  return <AccountPage><MyOrders /></AccountPage>
}
