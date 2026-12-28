export type MyOrder = {
  ref: string
  paidAt: string
  customerEmail: string
  amountCents: number
  currency: string
  paymentStatus: 'paid' | 'expired' | 'failed'
  productSlug?: string
  productName?: string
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

export type InvoiceCustomer = { name: string; address: string; postalCode: string; city: string }
export type InvoiceProblem = 'refunded' | 'invalid_customer' | 'no_invoice' | 'unavailable'
export type InvoiceResult =
  | { status: 'ready'; pdf: Blob; fileName: string }
  /** Pas encore créée. `isExample` : seul un exemple sans valeur est possible pour l'instant. */
  | { status: 'to_create'; isExample: boolean }
  | { status: 'problem'; problem: InvoiceProblem }

/** Sans client : la facture déjà créée. Avec client : la crée si besoin, sinon rend la même. */
export async function getMyInvoice(ref: string, customer?: InvoiceCustomer): Promise<InvoiceResult> {
  const response = await fetch(`/api/me/orders/${ref}/invoice`, {
    credentials: 'include',
    ...(customer && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(customer) }),
  }).catch(() => null)
  if (response?.ok && response.headers.get('content-type') === 'application/pdf') {
    const fileName = response.headers.get('content-disposition')?.match(/filename="([^"]+)"/)?.[1] ?? 'Facture.pdf'
    return { status: 'ready', pdf: await response.blob(), fileName }
  }
  const payload = (await response?.json().catch(() => null)) as { code?: string; example?: boolean } | null | undefined
  switch (payload?.code) {
    case 'to_create': return { status: 'to_create', isExample: payload.example !== false }
    case 'refunded':
    case 'invalid_customer': return { status: 'problem', problem: payload.code }
    case 'not_paid':
    case 'unknown_item':
    case 'unknown_payment': return { status: 'problem', problem: 'no_invoice' }
    default: return { status: 'problem', problem: 'unavailable' }
  }
}
