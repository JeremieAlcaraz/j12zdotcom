/** Ouvre le paiement Stripe d'une offre. Sans compte connecté, passe par la connexion puis revient sur la page. */
export async function openCheckout(slug: string): Promise<void> {
  const res = await fetch('/bff/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug }),
  })
  if (res.status === 401) {
    const { pathname, search } = window.location
    window.location.href = `/auth/signin?redirect=${encodeURIComponent(pathname + search)}`
    return
  }
  const data: { url?: string; error?: string } | null = await res.json().catch(() => null)
  if (!res.ok || !data?.url) throw new Error(data?.error ?? 'Le paiement est indisponible pour le moment. Réessaie dans un instant.')
  window.location.href = data.url
}
