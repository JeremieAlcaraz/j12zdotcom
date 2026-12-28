import { useState } from 'react'
import type { BillingAddress } from '@jeremie/domain'

import { getMyInvoice, type InvoiceProblem } from '../api/myOrders'
import InvoiceDialog from './InvoiceDialog'
import InvoiceProblemText from './InvoiceProblemText'

const invoicePage = (orderRef: string) => `/auth/orders/${orderRef}`

/** « Ma facture » : ouvre sa page. La première fois, montre à quel nom elle sera. */
export default function InvoiceButton({ orderRef, isRefunded }: { orderRef: string; isRefunded: boolean }) {
  const [isLoading, setIsLoading] = useState(false)
  const [problem, setProblem] = useState<InvoiceProblem | null>(null)
  const [dialog, setDialog] = useState<{ isExample: boolean; known: Partial<BillingAddress> } | null>(null)
  const openPage = () => window.location.assign(invoicePage(orderRef))

  const openInvoice = async () => {
    setIsLoading(true)
    setProblem(null)
    const result = await getMyInvoice(orderRef)
    if (result.status === 'ready') return openPage()
    setIsLoading(false)
    if (result.status === 'problem') setProblem(result.problem)
    // Une facture créée avant le remboursement reste disponible : on ne bloque qu'une création.
    else if (isRefunded) setProblem('refunded')
    else setDialog({ isExample: result.isExample, known: result.known })
  }

  return (
    <>
      <button type="button" className="soft-button soft-button--outline soft-button--small" disabled={isLoading} onClick={() => void openInvoice()}>
        {isLoading ? 'Je cherche ta facture…' : 'Ma facture'}
      </button>
      {problem && <InvoiceProblemText problem={problem} />}
      {dialog && <InvoiceDialog orderRef={orderRef} {...dialog} onReady={openPage} onClose={() => setDialog(null)} />}
    </>
  )
}
