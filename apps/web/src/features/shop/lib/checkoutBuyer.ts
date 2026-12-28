import type { CheckoutBuyer } from './checkoutCustomer'

const CORE_INTERNAL_BASE_URL = (import.meta.env.CORE_INTERNAL_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '')

/** Le compte connecté, lu par core. Null sans session ; lève une erreur si core ne répond pas. */
export async function getSignedInBuyer(request: Request): Promise<CheckoutBuyer | null> {
  const cookie = request.headers.get('cookie')
  if (!cookie) return null

  const response = await fetch(`${CORE_INTERNAL_BASE_URL}/api/auth/get-session`, {
    headers: { cookie, accept: 'application/json' },
  })
  if (response.status === 401) return null
  if (!response.ok) throw new Error(`get-session a répondu ${response.status}`)

  const session: { user?: Partial<CheckoutBuyer> } | null = await response.json()
  const { id, email, name } = session?.user ?? {}
  return id ? { id, email, name } : null
}
