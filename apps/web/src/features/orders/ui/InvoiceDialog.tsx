import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

import { getMyInvoice, type InvoiceCustomer, type InvoiceProblem } from '../api/myOrders'
import { savePdf } from '../lib/savePdf'
import InvoiceProblemText from './InvoiceProblemText'
import ReceiptButton from './ReceiptButton'

interface InvoiceDialogProps {
  orderRef: string
  isExample: boolean
  onClose: () => void
}

/** Demande à quel nom faire la facture, la crée, puis l'enregistre en PDF. */
export default function InvoiceDialog({ orderRef, isExample, onClose }: InvoiceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [problem, setProblem] = useState<InvoiceProblem | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const customer = Object.fromEntries(new FormData(event.currentTarget)) as InvoiceCustomer
    setIsSaving(true)
    setProblem(null)
    const result = await getMyInvoice(orderRef, customer)
    setIsSaving(false)
    if (result.status === 'ready') {
      savePdf(result.pdf, result.fileName)
      onClose()
    } else {
      setProblem(result.status === 'problem' ? result.problem : 'unavailable')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="soft-dialog"
      aria-labelledby="invoice-dialog-title"
      onCancel={event => {
        event.preventDefault()
        if (!isSaving) onClose()
      }}
    >
      <button type="button" className="soft-dialog__close" aria-label="Fermer" disabled={isSaving} onClick={onClose}>
        <X aria-hidden="true" />
      </button>
      <h2 id="invoice-dialog-title">Ta facture est presque prête</h2>
      <p className="soft-dialog__text">
        {isExample
          ? 'Les vraies factures arrivent bientôt. En attendant, voici un exemple, sans valeur. Rien n’est gardé.'
          : 'À quel nom dois-je la faire ?'}
      </p>
      <form className="invoice-form" onSubmit={event => void save(event)}>
        <label>Nom<input className="soft-field" name="name" autoComplete="name" maxLength={100} required /></label>
        <label>Adresse<input className="soft-field" name="address" autoComplete="street-address" maxLength={160} required /></label>
        <label>Code postal<input className="soft-field" name="postalCode" autoComplete="postal-code" maxLength={12} required /></label>
        <label>Ville<input className="soft-field" name="city" autoComplete="address-level2" maxLength={80} required /></label>
        {!isExample && (
          <p className="invoice-form__note">
            Ces informations sont fixées une fois la facture créée. Pour une entreprise, <a className="soft-link" href="/contact">écris-moi</a>.
          </p>
        )}
        {problem && <InvoiceProblemText problem={problem} />}
        <div className="soft-dialog__actions">
          <button type="submit" className="soft-button" disabled={isSaving}>
            {isSaving ? 'Je prépare ta facture…' : isExample ? 'Enregistrer l’exemple en PDF' : 'Enregistrer en PDF'}
          </button>
          {isExample && <ReceiptButton orderRef={orderRef} />}
        </div>
      </form>
    </dialog>
  )
}
