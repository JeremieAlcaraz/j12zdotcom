import type { FormEvent, ReactNode } from 'react'
import type { BillingAddress } from '@jeremie/domain'

import './billing-form.css'

interface BillingFormProps {
  /** Ce qu'on sait déjà : le membre vérifie au lieu de recopier. */
  known?: Partial<BillingAddress> | null
  onSubmit: (address: BillingAddress) => void
  /** Messages et bouton. */
  children: ReactNode
}

/** Nom et adresse de facturation. */
export default function BillingForm({ known, onSubmit, children }: BillingFormProps) {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const field = (name: string) => String(fields.get(name) ?? '')
    onSubmit({ name: field('name'), address: field('address'), postalCode: field('postalCode'), city: field('city') })
  }

  return (
    <form className="billing-form" onSubmit={submit}>
      <label>Nom<input className="soft-field" name="name" autoComplete="name" maxLength={100} defaultValue={known?.name} required /></label>
      <label>Adresse<input className="soft-field" name="address" autoComplete="street-address" maxLength={160} defaultValue={known?.address} required /></label>
      <label>Code postal<input className="soft-field" name="postalCode" autoComplete="postal-code" maxLength={12} defaultValue={known?.postalCode} required /></label>
      <label>Ville<input className="soft-field" name="city" autoComplete="address-level2" maxLength={80} defaultValue={known?.city} required /></label>
      {children}
    </form>
  )
}
