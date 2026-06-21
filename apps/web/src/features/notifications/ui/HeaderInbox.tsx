import type { InboxNotification } from '../model/types'

import { Heart, Mail } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'

import { initialInboxNotifications } from '../model/seed'
import FloatingParticles from './FloatingParticles'
import InboxModal from './InboxModal'
import InboxPopover from './InboxPopover'
import InboxToast from './InboxToast'

export default function HeaderInbox() {
  const popoverId = useId()
  const reduceMotion = useReducedMotion()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<InboxNotification[]>(initialInboxNotifications)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [selectedNotification, setSelectedNotification] = useState<InboxNotification | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [particleTrigger, setParticleTrigger] = useState(0)

  const unreadCount = notifications.filter(notification => !notification.isRead).length

  const focusTrigger = () => {
    window.requestAnimationFrame(() => buttonRef.current?.focus())
  }

  const closeInbox = ({ returnFocus = false }: { returnFocus?: boolean } = {}) => {
    setIsOpen(false)
    setExpandedId(null)
    if (returnFocus) focusTrigger()
  }

  const closeModal = ({ returnFocus = true }: { returnFocus?: boolean } = {}) => {
    setSelectedNotification(null)
    if (returnFocus) focusTrigger()
  }

  useEffect(() => {
    if (!isOpen && !selectedNotification) return undefined

    const handlePointerDown = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        closeInbox()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (selectedNotification) {
          closeModal()
          return
        }
        closeInbox({ returnFocus: true })
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, selectedNotification])

  useEffect(() => {
    if (!toastMessage) return undefined

    const timer = window.setTimeout(() => {
      setToastMessage(null)
    }, 3200)

    return () => window.clearTimeout(timer)
  }, [toastMessage])

  const markAsRead = (id: string) => {
    setNotifications(current =>
      current.map(notification =>
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    )
  }

  const handleNotificationSelect = (notification: InboxNotification) => {
    if (!notification.isRead) markAsRead(notification.id)

    if (notification.actionType === 'modal') {
      setIsOpen(false)
      setSelectedNotification(notification)
      setParticleTrigger(Date.now())
      return
    }

    setExpandedId(current => (current === notification.id ? null : notification.id))
  }

  const handleMarkAllAsRead = () => {
    setNotifications(current => current.map(notification => ({ ...notification, isRead: true })))
    setExpandedId(null)
  }

  const handleDelete = (id: string) => {
    setNotifications(current => current.filter(notification => notification.id !== id))
    setExpandedId(current => (current === id ? null : current))
  }

  const handleAction = (notification: InboxNotification) => {
    setToastMessage(`${notification.actionLabel ?? 'Action'} gardée avec douceur ✨`)
    setExpandedId(null)
  }

  const handleModalClose = () => {
    closeModal()
    setToastMessage('Lettre gardée avec soin ✨')
  }

  const handleModalDismiss = () => {
    closeModal()
  }

  return (
    <div className="relative" ref={rootRef}>
      <FloatingParticles trigger={particleTrigger} />
      <InboxToast message={toastMessage} />
      <InboxModal
        notification={selectedNotification}
        onClose={handleModalClose}
        onDismiss={handleModalDismiss}
      />

      <motion.button
        ref={buttonRef}
        type="button"
        animate={!reduceMotion && unreadCount > 0 && !isOpen ? 'unread' : 'idle'}
        variants={{
          unread: {
            rotate: [0, -10, 12, -7, 5, 0],
            scale: [1, 1.04, 1, 1.03, 1],
          },
          idle: { rotate: 0, scale: 1 },
        }}
        transition={{ duration: 0.55, repeat: Infinity, repeatDelay: 4, ease: 'easeInOut' }}
        onClick={() => {
          if (isOpen) {
            closeInbox()
            return
          }
          setIsOpen(true)
        }}
        className="btn btn-ghost btn-circle group relative"
        aria-label={unreadCount > 0 ? `Ouvrir l'inbox, ${unreadCount} non lus` : "Ouvrir l'inbox"}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        aria-haspopup="dialog"
      >
        <span className="relative flex h-6 w-6 items-center justify-center" aria-hidden="true">
          <Mail
            className="text-base-content/70 group-hover:text-primary h-6 w-6 transition-colors"
            strokeWidth={1.7}
          />
          <Heart
            className={`absolute h-3.5 w-3.5 fill-current transition-colors ${
              unreadCount > 0 ? 'text-primary' : 'text-base-content/25'
            }`}
          />
        </span>

        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="border-base-100 bg-primary absolute right-2 top-2 h-2.5 w-2.5 rounded-full border-2 shadow-sm"
              aria-hidden="true"
            />
          )}
        </AnimatePresence>
      </motion.button>

      <div>
        <InboxPopover
          id={popoverId}
          isOpen={isOpen}
          notifications={notifications}
          unreadCount={unreadCount}
          expandedId={expandedId}
          onNotificationSelect={handleNotificationSelect}
          onMarkAllAsRead={handleMarkAllAsRead}
          onDelete={handleDelete}
          onAction={handleAction}
        />
      </div>
    </div>
  )
}
