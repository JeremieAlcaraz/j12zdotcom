import { useEffect, useState } from 'react'
import type { BillingAddress } from '@jeremie/domain'

import { getMyBillingAddress, saveMyBillingAddress } from '@features/orders/api/billingAddress'
import BillingForm from '@features/orders/ui/BillingForm'
import AccountRow from './AccountRow'

type Status = 'idle' | 'saving' | 'saved' | 'error'

/** Ligne « Adresse de facturation ». Absente si le site ne peut pas encore la garder. */
export default function AccountBilling() {
  const [address, setAddress] = useState<BillingAddress | null>()
  const [status, setStatus] = useState<Status>('idle')

  useEffect(() => {
    let mounted = true
    getMyBillingAddress()
      .then(loaded => { if (mounted) setAddress(loaded) })
      .catch(() => undefined)
    return () => { mounted = false }
  }, [])

  if (address === undefined) return null

  const save = async (next: BillingAddress) => {
    setStatus('saving')
    const isSaved = await saveMyBillingAddress(next)
    if (isSaved) setAddress(next)
    setStatus(isSaved ? 'saved' : 'error')
  }

  return (
    <section className="soft-wrap soft-section" aria-labelledby="facturation-titre">
      <h2 id="facturation-titre">Mes achats</h2>
      <div className="account-rows">
        <AccountRow
          title="Adresse de facturation"
          description={address ? `${address.address}, ${address.postalCode} ${address.city}` : 'Tu la donnes une seule fois, à ton premier achat'}
          action={address ? 'Modifier' : 'Ajouter'}
        >
          <p>Je la reprends pour tes prochains achats et tes prochaines factures. Celles que tu as déjà ne changent pas.</p>
          <BillingForm known={address} onSubmit={next => void save(next)}>
            {status === 'saved' && <p className="billing-form__note" role="status">C’est enregistré.</p>}
            {status === 'error' && <p className="account-error" role="alert">Ton adresse n’a pas pu être enregistrée. Vérifie-la, puis réessaie.</p>}
            <div className="soft-actions">
              <button type="submit" className="soft-button soft-button--small" disabled={status === 'saving'}>
                {status === 'saving' ? 'J’enregistre…' : 'Enregistrer'}
              </button>
            </div>
          </BillingForm>
        </AccountRow>
      </div>
    </section>
  )
}
