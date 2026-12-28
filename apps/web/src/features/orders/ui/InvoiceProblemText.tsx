import type { InvoiceProblem } from '../api/myOrders'

const TEXTS: Record<InvoiceProblem, string> = {
  refunded: 'Cette commande a été remboursée. Pour un document de remboursement,',
  no_invoice: 'Je ne peux pas créer cette facture automatiquement. Pour la recevoir,',
  invalid_customer: 'Il manque une information, ou une lettre ne passe pas. Vérifie les quatre champs, ou',
  unavailable: 'Ta facture n’est pas disponible pour le moment. Réessaie plus tard, ou',
}

export default function InvoiceProblemText({ problem }: { problem: InvoiceProblem }) {
  return (
    <p className={problem === 'refunded' ? undefined : 'account-error'} role="alert">
      {TEXTS[problem]} <a className="soft-link" href="/contact">écris-moi</a>.
    </p>
  )
}
