import { motion, AnimatePresence } from 'motion/react'
import { useEffect } from 'react'

interface TicketChoiceModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function TicketChoiceModal({ isOpen, onClose }: TicketChoiceModalProps) {
  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay — separate layer so it never bleeds onto the modal */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={onClose}
          />

          {/* Modal container — above the overlay */}
          <div className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none" style={{ zIndex: 51 }}>
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="relative w-full max-w-md rounded-[32px] p-8 shadow-2xl overflow-hidden pointer-events-auto"
              style={{ backgroundColor: 'var(--event-card-bg)' }}
              onClick={e => e.stopPropagation()}
            >
              <img
                src="/covers/mascots/godzilla-todoux-pointing.svg"
                alt=""
                aria-hidden="true"
                className="absolute -bottom-2 -right-2 w-28 opacity-80 pointer-events-none select-none"
              />
              <h2 className="text-2xl font-bold font-display text-center mb-2">
                Comment tu veux ton ticket ?
              </h2>
              <p className="text-center mb-8" style={{ color: 'var(--card-text-muted)' }}>
                Deux options s'offrent à toi.
              </p>

              <div className="flex flex-col gap-4">
                {/* Option Effort — Love Coins (coming soon) */}
                <div className="rounded-2xl p-5 opacity-50 cursor-not-allowed" style={{ border: '1.5px solid var(--card-border)' }}>
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">💜</span>
                    <div>
                      <p className="font-bold text-base">Avec des Love Coins</p>
                      <p className="text-sm mt-0.5" style={{ color: 'var(--card-text-muted)' }}>
                        Dépense tes coins gagnés en participant à la communauté.
                      </p>
                      <span className="inline-block mt-2 text-xs font-bold px-2 py-0.5 rounded-full uppercase tracking-wider" style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 15%, transparent)', color: 'var(--ds-primary)' }}>
                        Bientôt disponible
                      </span>
                    </div>
                  </div>
                </div>

                {/* Option Argent — Acheter */}
                <a
                  href="/shop/ticket-violet"
                  className="block rounded-2xl p-5 transition-all hover:opacity-90 active:scale-[0.99] no-underline"
                  style={{ backgroundColor: 'var(--event-join-btn-bg)', boxShadow: 'var(--event-join-btn-shadow)' }}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-3xl">💳</span>
                    <div>
                      <p className="font-bold text-base" style={{ color: 'var(--event-join-btn-text)' }}>Acheter un Ticket Violet — 15€</p>
                      <p className="text-sm mt-0.5" style={{ color: 'color-mix(in srgb, var(--event-join-btn-text) 75%, transparent)' }}>
                        Paiement sécurisé via Stripe. Ticket permanent dans ton wallet.
                      </p>
                    </div>
                  </div>
                </a>
              </div>

              <button
                onClick={onClose}
                className="w-full mt-6 font-bold py-3 rounded-2xl transition-all hover:opacity-80 text-sm"
                style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, transparent)', color: 'var(--ds-primary)' }}
              >
                Annuler
              </button>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
