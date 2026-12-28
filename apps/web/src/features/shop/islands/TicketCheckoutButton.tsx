import { useState } from 'react'
import { MotionConfig, motion } from 'motion/react'
import { openCheckout } from '@features/shop/lib/openCheckout'

/** Bouton d'achat d'une offre : voir openCheckout pour le passage par la connexion. */
export const TicketCheckoutButton = ({ slug, label }: { slug: string; label: string }) => {
  const [isLoading, setIsLoading] = useState(false)

  const runCheckout = async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      await openCheckout(slug)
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
