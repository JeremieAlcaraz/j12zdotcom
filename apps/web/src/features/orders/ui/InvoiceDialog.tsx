import { useEffect, useRef, useState, type FormEvent } from 'react'
import { X } from 'lucide-react'

import { getMyInvoice, keepExample, type InvoiceProblem } from '../api/myOrders'
import InvoiceProblemText from './InvoiceProblemText'

interface InvoiceDialogProps {
  orderRef: string
  isExample: boolean
  onReady: () => void
  onClose: () => void
}

/** Demande à quel nom faire la facture, puis la crée. */
export default function InvoiceDialog({ orderRef, isExample, onReady, onClose }: InvoiceDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [isCreating, setIsCreating] = useState(false)
  const [problem, setProblem] = useState<InvoiceProblem | null>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  const create = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const field = (name: string) => String(fields.get(name) ?? '')
    setIsCreating(true)
    setProblem(null)
    const result = await getMyInvoice(orderRef, { name: field('name'), address: field('address'), postalCode: field('postalCode'), city: field('city') })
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
        {isExample ? 'Voici un exemple, sans valeur. Tes informations restent dans cet onglet.' : 'À quel nom dois-je la faire ?'}
      </p>
      <form className="invoice-form" onSubmit={event => void create(event)}>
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
          <button type="submit" className="soft-button" disabled={isCreating}>
            {isCreating ? 'Je prépare ta facture…' : isExample ? 'Voir l’exemple' : 'Créer ma facture'}
          </button>
        </div>
      </form>
    </dialog>
  )
}
