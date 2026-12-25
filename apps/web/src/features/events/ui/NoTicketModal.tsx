import { motion, AnimatePresence } from 'motion/react'
import { useEffect } from 'react'
import { getDaysUntilNextMonthlyTicketReset } from '../lib/ticketResetCountdown'

interface NoTicketModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function NoTicketModal({ isOpen, onClose, onConfirm }: NoTicketModalProps) {
  const resetDays = getDaysUntilNextMonthlyTicketReset()
  const resetUnit = resetDays === 1 ? 'jour' : 'jours'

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
              <div className="text-5xl mb-4 text-center">😭</div>
              <h2 className="text-2xl font-bold font-display text-center mb-3">
                Tu n’as plus de ticket rose
              </h2>
              <p className="text-center mb-5" style={{ color: 'var(--card-text-muted)' }}>
                Pour rejoindre cet événement gratuitement, il te faut un ticket rose disponible.
              </p>
              <div
                className="mb-5 rounded-3xl px-5 py-4 text-center text-sm leading-relaxed"
                style={{
                  backgroundColor: 'color-mix(in srgb, var(--ds-primary) 9%, transparent)',
                  color: 'var(--card-text-muted)',
                }}
              >
                <p className="font-semibold" style={{ color: 'var(--ds-text)' }}>
                  Pas de panique 💗
                </p>
                <p>Tes tickets roses reviennent au début de chaque mois.</p>
                <p className="mt-1 font-semibold" style={{ color: 'var(--ds-primary-ink)' }}>
                  Prochain reset dans {resetDays} {resetUnit}.
                </p>
              </div>
              <p className="text-center mb-8" style={{ color: 'var(--card-text-muted)' }}>
                Si tu veux participer maintenant, tu peux obtenir un ticket avec des Love Coins ou en l’achetant directement.
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={onConfirm}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }}
                >
                  Obtenir un ticket maintenant
                </button>
                <button
                  onClick={onClose}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-80"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--ds-primary) 10%, transparent)', color: 'var(--ds-primary-ink)' }}
                >
                  Attendre le prochain reset
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
