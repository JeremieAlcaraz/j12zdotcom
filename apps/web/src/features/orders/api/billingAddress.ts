import type { BillingAddress } from '@jeremie/domain'

const URL = '/api/me/billing-address'
type Payload = { success?: boolean; data?: BillingAddress | null } | null

/** L'adresse du compte, ou null si elle n'est pas encore connue. Lève une erreur si le site ne peut pas la garder. */
export async function getMyBillingAddress(): Promise<BillingAddress | null> {
  const response = await fetch(URL, { credentials: 'include' })
  const payload = (await response.json().catch(() => null)) as Payload
  if (!response.ok || !payload?.success) throw new Error(`billing_address_${response.status}`)
  return payload.data ?? null
}

/** Faux si l'adresse n'a pas été gardée. */
export async function saveMyBillingAddress(address: BillingAddress): Promise<boolean> {
  const response = await fetch(URL, {
    method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(address),
  }).catch(() => null)
  return response?.ok ?? false
}
