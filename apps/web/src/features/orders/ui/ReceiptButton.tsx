import { useState } from 'react'

import { getMyReceiptUrl } from '../api/myOrders'

/** Le reçu de paiement de Stripe, tant que la vraie facture n'est pas disponible. */
export default function ReceiptButton({ orderRef }: { orderRef: string }) {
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
      <button type="button" className="soft-button soft-button--outline" disabled={status === 'loading'} onClick={() => void openReceipt()}>
        {status === 'loading' ? 'Je cherche ton reçu…' : 'Voir mon reçu de paiement'}
      </button>
      {status === 'error' && (
        <p className="account-error" role="alert">
          Ton reçu ne s’ouvre pas pour le moment. Réessaie plus tard, ou <a className="soft-link" href="/contact">écris-moi</a>.
        </p>
      )}
    </>
  )
}
