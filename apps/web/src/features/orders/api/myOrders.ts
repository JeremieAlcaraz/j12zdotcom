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
export const getMyReceiptUrl = async (ref: string) => (await getData<{ url: string }>(`/${ref}/receipt`)).url
