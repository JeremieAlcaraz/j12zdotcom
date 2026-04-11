import { motion, AnimatePresence } from 'motion/react'
import { useEffect } from 'react'

interface NoTicketModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function NoTicketModal({ isOpen, onClose, onConfirm }: NoTicketModalProps) {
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
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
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
              <div className="text-5xl mb-4 text-center">😭</div>
              <h2 className="text-2xl font-bold font-display text-center mb-3">
                Mais je veux participer !
              </h2>
              <p className="text-center mb-8" style={{ color: 'var(--card-text-muted)' }}>
                Pour rejoindre cet événement, tu as besoin d'un ticket.
                Tu peux en obtenir un avec des Love Coins ou en en achetant un directement.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={onConfirm}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--event-join-btn-bg)', color: 'var(--event-join-btn-text)', boxShadow: 'var(--event-join-btn-shadow)' }}
                >
                  Oui je veux mon ticket !
                </button>
                <button
                  onClick={onClose}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-80"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, transparent)', color: 'var(--ds-primary)' }}
                >
                  Annuler
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
