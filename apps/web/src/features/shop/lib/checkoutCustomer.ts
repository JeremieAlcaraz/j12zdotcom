import { createHash } from 'node:crypto'
import type Stripe from 'stripe'
import type { BillingProfile, BillingProfileRepository } from '@jeremie/domain'
import { stripe, stripeMode } from './stripe'

export interface CheckoutBuyer {
  id: string
  email?: string
  name?: string
}

type CustomerParams = Pick<
  Stripe.Checkout.SessionCreateParams,
  'customer' | 'customer_update' | 'billing_address_collection' | 'saved_payment_method_options'
>

/** Un seul client Stripe par compte. La même clé d'idempotence rend le même client à deux achats lancés ensemble. */
async function createCustomer(profiles: BillingProfileRepository, buyer: CheckoutBuyer, { address }: BillingProfile, previous = ''): Promise<string> {
  const params: Stripe.CustomerCreateParams = {
    email: buyer.email,
    name: address?.name ?? buyer.name,
    ...(address && { address: { line1: address.address, postal_code: address.postalCode, city: address.city } }),
    metadata: { userId: buyer.id },
  }
  const idempotencyKey = `customer-${createHash('sha256').update(JSON.stringify([params, previous])).digest('hex')}`
  const { id } = await stripe.customers.create(params, { idempotencyKey })
  await profiles.saveStripeCustomer(buyer.id, stripeMode, id)
  return id
}

/** L'adresse complète est demandée une seule fois. Ensuite Stripe la connaît, avec la carte si l'acheteur a choisi de la garder. */
const customerParams = (customer: string, hasAddress: boolean): CustomerParams => ({
  customer,
  billing_address_collection: hasAddress ? 'auto' : 'required',
  // Une adresse déjà connue n'est jamais remplacée chez Stripe par une réponse partielle.
  ...(!hasAddress && { customer_update: { address: 'auto', name: 'auto' } }),
  saved_payment_method_options: { payment_method_save: 'enabled' },
})

const isMissingCustomer = (error: unknown) => {
  const { code, param } = (error ?? {}) as { code?: string; param?: string }
  return code === 'resource_missing' && param === 'customer'
}

/** Ouvre le paiement au nom du client Stripe du compte. Un souci avec ce client n'empêche jamais d'acheter. */
export async function openCustomerCheckout(
  profiles: BillingProfileRepository,
  buyer: CheckoutBuyer,
  params: Stripe.Checkout.SessionCreateParams,
): Promise<Stripe.Checkout.Session> {
  const profile = await profiles.get(buyer.id).catch(() => null)
  // Rien ne peut encore être gardé : ne pas demander une adresse à chaque achat.
  if (!profile) return stripe.checkout.sessions.create(params)

  const hasAddress = profile.address !== null
  const known = profile.stripeCustomers[stripeMode]
  const open = (customer: string) => stripe.checkout.sessions.create({ ...params, ...customerParams(customer, hasAddress) })
  const create = (previous?: string) => createCustomer(profiles, buyer, profile, previous).catch((error: unknown) => {
    console.error('[checkout] Stripe customer not created:', (error as { code?: string })?.code ?? 'unknown')
    return null
  })
  const openWithout = () => stripe.checkout.sessions.create({ ...params, billing_address_collection: hasAddress ? 'auto' : 'required' })

  const customer = known ?? await create()
  if (!customer) return openWithout()
  try {
    return await open(customer)
  } catch (error) {
    if (!isMissingCustomer(error)) throw error
    // Effacé depuis Stripe : le compte en reçoit un nouveau.
    const replacement = await create(customer)
    return replacement ? open(replacement) : openWithout()
  }
}
