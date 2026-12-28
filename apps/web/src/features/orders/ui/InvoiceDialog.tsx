import { useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import type { BillingAddress } from '@jeremie/domain'

import { getMyInvoice, keepExample, type InvoiceProblem } from '../api/myOrders'
import BillingForm from './BillingForm'
import InvoiceProblemText from './InvoiceProblemText'

interface InvoiceDialogProps {
  orderRef: string
  isExample: boolean
  /** L'adresse du compte, déjà remplie : il reste à vérifier. */
  known: Partial<BillingAddress>
  onReady: () => void
  onClose: () => void
}

/** Montre à quel nom sera la facture, puis la crée. Une facture ne se corrige pas : le membre vérifie avant. */
export default function InvoiceDialog({ orderRef, isExample, known, onReady, onClose }: InvoiceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [problem, setProblem] = useState<InvoiceProblem | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  const create = async (address: BillingAddress) => {
    setIsCreating(true)
    setProblem(null)
    const result = await getMyInvoice(orderRef, address)
    if (result.status === 'ready') {
      if (!result.invoice.number) keepExample(orderRef, result.invoice)
      onReady()
      return
    }
    setIsCreating(false)
    setProblem(result.status === 'problem' ? result.problem : 'unavailable')
  }

  return (
    <dialog
      ref={dialogRef}
      className="soft-dialog"
      aria-labelledby="invoice-dialog-title"
      onCancel={event => {
        event.preventDefault()
        if (!isCreating) onClose()
      }}
    >
      <button type="button" className="soft-dialog__close" aria-label="Fermer" disabled={isCreating} onClick={onClose}>
        <X aria-hidden="true" />
      </button>
      <h2 id="invoice-dialog-title">Ta facture est presque prête</h2>
      <p className="soft-dialog__text">
        {isExample
          ? 'Voici un exemple, sans valeur. Tes informations restent dans cet onglet.'
          : known.address ? 'Vérifie ton adresse, et c’est tout.' : 'À quel nom dois-je la faire ? Je garde ton adresse pour la prochaine fois.'}
      </p>
      <BillingForm known={known} onSubmit={address => void create(address)}>
        {!isExample && (
          <p className="billing-form__note">
            Ces informations sont fixées une fois la facture créée. Pour une entreprise, <a className="soft-link" href="/contact">écris-moi</a>.
          </p>
        )}
        {problem && <InvoiceProblemText problem={problem} />}
        <div className="soft-dialog__actions">
          <button type="submit" className="soft-button" disabled={isCreating}>
            {isCreating ? 'Je prépare ta facture…' : isExample ? 'Voir l’exemple' : 'Créer ma facture'}
          </button>
        </div>
      </BillingForm>
    </dialog>
  )
}
