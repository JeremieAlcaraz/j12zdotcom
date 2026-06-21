import type { ReactNode } from 'react'
import type { InboxNotification, InboxNotificationIcon } from '../model/types'

import { Coffee, Heart, Sparkles, Star, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useRef } from 'react'

import { inboxModalIconStyle, inboxModalStyle } from './styles'

const iconMap: Record<InboxNotificationIcon, ReactNode> = {
  heart: <Heart className="h-10 w-10 fill-current" />,
  star: <Star className="h-10 w-10 fill-current" />,
  coffee: <Coffee className="h-10 w-10" />,
  sparkles: <Sparkles className="h-10 w-10 fill-current" />,
}

function getFocusableElements(container: HTMLElement) {
  return Array.from(
    container.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter(element => !element.hasAttribute('aria-hidden'))
}

export default function InboxModal({
  notification,
  onClose,
  onDismiss,
}: {
  notification: InboxNotification | null
  onClose: () => void
  onDismiss: () => void
}) {
  const reduceMotion = useReducedMotion()
  const dialogRef = useRef<HTMLDivElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!notification) return undefined

    const focusCloseButton = window.setTimeout(() => closeButtonRef.current?.focus(), 0)

    const handleDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        onDismiss()
        return
      }

      if (event.key !== 'Tab' || !dialogRef.current) return

      const focusableElements = getFocusableElements(dialogRef.current)
      if (focusableElements.length === 0) return

      const firstElement = focusableElements[0]
      const lastElement = focusableElements[focusableElements.length - 1]
      const activeElement = document.activeElement

      if (!dialogRef.current.contains(activeElement)) {
        event.preventDefault()
        firstElement.focus()
        return
      }

      if (event.shiftKey && activeElement === firstElement) {
        event.preventDefault()
        lastElement.focus()
        return
      }

      if (!event.shiftKey && activeElement === lastElement) {
        event.preventDefault()
        firstElement.focus()
      }
    }

    document.addEventListener('keydown', handleDocumentKeyDown, true)

    return () => {
      window.clearTimeout(focusCloseButton)
      document.removeEventListener('keydown', handleDocumentKeyDown, true)
    }
  }, [notification, onDismiss])

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="bg-base-100/70 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={onDismiss}
        >
          <motion.div
            ref={dialogRef}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', damping: 25, stiffness: 340 }}
            className="text-base-content relative flex w-full max-w-[22rem] flex-col items-center rounded-[2rem] border p-8 text-center"
            style={inboxModalStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-inbox-modal-title"
            aria-describedby="header-inbox-modal-description"
            onClick={event => event.stopPropagation()}
          >
            <button
              ref={closeButtonRef}
              type="button"
              autoFocus
              onClick={onDismiss}
              className="btn btn-ghost btn-circle btn-sm absolute right-4 top-4"
              aria-label="Fermer le mot doux"
            >
              <X className="h-5 w-5" />
            </button>

            <div
              className="mb-6 flex h-20 w-20 rotate-3 items-center justify-center rounded-[1.5rem] shadow-sm"
              style={inboxModalIconStyle}
            >
              {iconMap[notification.icon]}
            </div>

            <h2 id="header-inbox-modal-title" className="mb-2 text-2xl font-bold tracking-tight">
              {notification.title}
            </h2>
            <p
              id="header-inbox-modal-description"
              className="text-base-content/70 mb-8 text-balance leading-relaxed"
            >
              {notification.message}
            </p>

            <button type="button" onClick={onClose} className="btn btn-primary w-full rounded-2xl">
              Garder ce mot doux
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
