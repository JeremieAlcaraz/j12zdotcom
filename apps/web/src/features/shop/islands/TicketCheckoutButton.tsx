import { useState } from 'react'
import { MotionConfig, motion } from 'motion/react'

/** Ouvre le paiement Stripe d'une offre de type ticket. Sans compte connecté, passe par la connexion puis revient sur la page. */
export const TicketCheckoutButton = ({ slug, label }: { slug: string; label: string }) => {
  const [isLoading, setIsLoading] = useState(false)

  const runCheckout = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const res = await fetch('/bff/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      })
      if (res.status === 401) {
        window.location.href = `/auth/signin?redirect=${encodeURIComponent(window.location.pathname)}`
        return
      }
      const data: { url?: string; error?: string } | null = await res.json().catch(() => null)
      if (!res.ok || !data?.url) throw new Error(data?.error ?? 'Checkout indisponible')
      window.location.href = data.url
    } catch (error) {
      setIsLoading(false)
      window.alert(error instanceof Error ? error.message : 'Impossible d’ouvrir le checkout.')
    }
  }

  return (
    <MotionConfig reducedMotion="user">
      <motion.button
        type="button"
        className="soft-button"
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => void runCheckout()}
        disabled={isLoading}
      >
        {isLoading ? 'Ouverture…' : label}
      </motion.button>
    </MotionConfig>
  )
}
