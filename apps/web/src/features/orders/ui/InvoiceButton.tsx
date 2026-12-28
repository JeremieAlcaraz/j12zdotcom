import { useState } from 'react'

import { getMyInvoice, type InvoiceProblem } from '../api/myOrders'
import { savePdf } from '../lib/savePdf'
import InvoiceDialog from './InvoiceDialog'
import InvoiceProblemText from './InvoiceProblemText'

/** « Ma facture » : rend le même PDF à chaque fois. La première fois, demande à quel nom la faire. */
export default function InvoiceButton({ orderRef, isRefunded }: { orderRef: string; isRefunded: boolean }) {
  const [isLoading, setIsLoading] = useState(false)
  const [problem, setProblem] = useState<InvoiceProblem | null>(null)
  const [dialog, setDialog] = useState<{ isExample: boolean } | null>(null)

  const openInvoice = async () => {
    setIsLoading(true)
    setProblem(null)
    const result = await getMyInvoice(orderRef)
    setIsLoading(false)
    if (result.status === 'ready') savePdf(result.pdf, result.fileName)
    else if (result.status === 'problem') setProblem(result.problem)
    // Une facture créée avant le remboursement reste disponible : on ne bloque qu'une création.
    else if (isRefunded) setProblem('refunded')
    else setDialog({ isExample: result.isExample })
  }

  return (
    <>
      <button type="button" className="soft-button soft-button--outline soft-button--small" disabled={isLoading} onClick={() => void openInvoice()}>
        {isLoading ? 'Je cherche ta facture…' : 'Ma facture'}
      </button>
      {problem && <InvoiceProblemText problem={problem} />}
      {dialog && <InvoiceDialog orderRef={orderRef} isExample={dialog.isExample} onClose={() => setDialog(null)} />}
    </>
  )
}
