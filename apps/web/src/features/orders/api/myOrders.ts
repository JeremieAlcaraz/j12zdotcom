import type { BillingAddress, InvoiceData } from '@jeremie/domain'

export type MyOrder = {
  ref: string
  paidAt: string
  customerEmail: string
  amountCents: number
  currency: string
  paymentStatus: 'paid' | 'expired' | 'failed'
  productSlug?: string
  productName?: string
  /** Sinon, cette commande a le reçu habituel. */
  hasInvoice: boolean
}

export type MyOrderRefund = { refundedCents: number; isFull: boolean }

async function getData<T>(path: string): Promise<T> {
  const response = await fetch(`/api/me/orders${path}`, { credentials: 'include', headers: { Accept: 'application/json' } })
  const payload = (await response.json().catch(() => null)) as { success?: boolean; data?: T } | null
  if (!response.ok || !payload?.success || payload.data === undefined) throw new Error(`orders_${response.status}`)
  return payload.data
}

export const getMyOrders = () => getData<MyOrder[]>('')
/** Par référence de commande. Une commande absente n'a pas de remboursement connu. */
export const getMyRefunds = () => getData<Record<string, MyOrderRefund>>('/refunds')
/** Null quand la commande n'a pas de reçu chez Stripe. Lève une erreur si on n'a pas pu le savoir. */
export async function getMyReceiptUrl(ref: string): Promise<string | null> {
  try {
    return (await getData<{ url: string }>(`/${ref}/receipt`)).url
  } catch (error) {
    if (error instanceof Error && error.message === 'orders_404') return null
    throw error
  }
}

export type InvoiceProblem = 'refunded' | 'invalid_customer' | 'no_invoice' | 'unavailable'
export type InvoiceResult =
  | { status: 'ready'; invoice: InvoiceData }
  /** Pas encore créée. `isExample` : seul un exemple sans valeur est possible. */
  | { status: 'to_create'; isExample: boolean; known: Partial<BillingAddress> }
  | { status: 'problem'; problem: InvoiceProblem }

/** Sans client : la facture déjà créée. Avec client : la crée si besoin, sinon rend la même. */
export async function getMyInvoice(ref: string, customer?: BillingAddress): Promise<InvoiceResult> {
  const response = await fetch(`/api/me/orders/${ref}/invoice`, {
    credentials: 'include',
    ...(customer && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(customer) }),
  }).catch(() => null)
  const payload = (await response?.json().catch(() => null)) as { data?: InvoiceData; code?: string; example?: boolean; customer?: Partial<BillingAddress> } | null | undefined
  if (response?.ok && payload?.data) return { status: 'ready', invoice: payload.data }
  switch (payload?.code) {
    case 'to_create': return { status: 'to_create', isExample: payload.example !== false, known: payload.customer ?? {} }
    case 'refunded':
    case 'invalid_customer': return { status: 'problem', problem: payload.code }
    case 'not_paid':
    case 'unknown_item':
    case 'unknown_payment': return { status: 'problem', problem: 'no_invoice' }
    default: return { status: 'problem', problem: 'unavailable' }
  }
}

/** Un exemple n'est gardé nulle part sur le serveur : il reste dans cet onglet, le temps de le regarder. */
const exampleKey = (ref: string) => `invoice-example:${ref}`
export const keepExample = (ref: string, invoice: InvoiceData) => sessionStorage.setItem(exampleKey(ref), JSON.stringify(invoice))
export function readExample(ref: string): InvoiceData | null {
  const saved = sessionStorage.getItem(exampleKey(ref))
  return saved ? (JSON.parse(saved) as InvoiceData) : null
}
