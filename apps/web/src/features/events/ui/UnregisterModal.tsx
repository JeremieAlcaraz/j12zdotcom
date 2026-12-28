import { motion, AnimatePresence } from 'motion/react'
import { useEffect } from 'react'
import { getUnregisterNotice, type RegistrationTicketInfo } from '../lib/unregisterNotice'

interface UnregisterModalProps {
  /** Ouverte quand le ticket est connu. */
  ticketInfo: RegistrationTicketInfo | null
  onClose: () => void
  onConfirm: () => void
}

export default function UnregisterModal({ ticketInfo, onClose, onConfirm }: UnregisterModalProps) {
  const isOpen = ticketInfo !== null

  useEffect(() => {
    if (!isOpen) return
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {ticketInfo && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50"
            style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
            onClick={onClose}
          />

          <div className="fixed inset-0 flex items-center justify-center p-4 pointer-events-none" style={{ zIndex: 51 }}>
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="unregister-title"
              aria-describedby="unregister-notice"
              initial={{ opacity: 0, y: 40, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.97 }}
              transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              className="relative w-full max-w-md rounded-[32px] p-8 shadow-2xl pointer-events-auto"
              style={{ backgroundColor: 'var(--event-card-bg)' }}
            >
              <h2 id="unregister-title" className="text-2xl font-bold font-display text-center mb-3">
                Te désinscrire ?
              </h2>
              <p id="unregister-notice" className="text-center mb-8" style={{ color: 'var(--card-text-muted)' }}>
                {getUnregisterNotice(ticketInfo)}
              </p>
              <div className="flex flex-col gap-3">
                <button
                  autoFocus
                  onClick={onClose}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-90 active:scale-[0.98]"
                  style={{ backgroundColor: 'var(--ds-primary)', color: 'var(--ds-primary-content)' }}
                >
                  Garder ma place
                </button>
                <button
                  onClick={onConfirm}
                  className="w-full font-bold py-4 rounded-2xl transition-all hover:opacity-80"
                  style={{ backgroundColor: 'color-mix(in srgb, var(--color-error) 15%, transparent)', color: 'var(--color-error)' }}
                >
                  Me désinscrire
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  )
}
