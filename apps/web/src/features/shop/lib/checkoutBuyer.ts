const CORE_INTERNAL_BASE_URL = (import.meta.env.CORE_INTERNAL_BASE_URL || 'http://127.0.0.1:3000').replace(/\/+$/, '')

/** Le Ticket Violet crédite un compte : son paiement exige d'être connecté. */
export const ACCOUNT_OFFER_SLUG = 'ticket-violet'

/** Identifiant du compte connecté, lu par core. Null sans session ; lève une erreur si core ne répond pas. */
export async function getSignedInUserId(request: Request): Promise<string | null> {
  const cookie = request.headers.get('cookie')
  if (!cookie) return null

  const response = await fetch(`${CORE_INTERNAL_BASE_URL}/api/auth/get-session`, {
    headers: { cookie, accept: 'application/json' },
  })
  if (response.status === 401) return null
  if (!response.ok) throw new Error(`get-session a répondu ${response.status}`)

  const session: { user?: { id?: string } } | null = await response.json()
  return session?.user?.id || null
}
