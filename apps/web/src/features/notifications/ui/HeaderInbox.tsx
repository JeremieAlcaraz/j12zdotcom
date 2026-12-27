import type { InboxNotification } from '../model/types'

import type { Ref, RefObject } from 'react'
import { useEffect, useId, useImperativeHandle, useRef, useState } from 'react'

import { initialInboxNotifications } from '../model/seed'
import FloatingParticles from './FloatingParticles'
import InboxModal from './InboxModal'
import InboxPopover from './InboxPopover'
import InboxToast from './InboxToast'

export interface HeaderInboxHandle {
  open: () => void
}

interface HeaderInboxProps {
  ref?: Ref<HeaderInboxHandle>
  /** Bouton qui reprend le focus à la fermeture. */
  triggerRef: RefObject<HTMLButtonElement | null>
  onUnreadCountChange: (count: number) => void
}

/** Messages du site, ouverts depuis le panneau du compte. */
export default function HeaderInbox({ ref, triggerRef, onUnreadCountChange }: HeaderInboxProps) {
  const popoverId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<InboxNotification[]>(initialInboxNotifications)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [selectedNotification, setSelectedNotification] = useState<InboxNotification | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [particleTrigger, setParticleTrigger] = useState(0)

  const unreadCount = notifications.filter(notification => !notification.isRead).length

  useImperativeHandle(ref, () => ({ open: () => setIsOpen(true) }), [])

  useEffect(() => {
    onUnreadCountChange(unreadCount)
  }, [onUnreadCountChange, unreadCount])

  const focusTrigger = () => {
    window.requestAnimationFrame(() => triggerRef.current?.focus())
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
    <div ref={rootRef}>
      <FloatingParticles trigger={particleTrigger} />
      <InboxToast message={toastMessage} />
      <InboxModal
        notification={selectedNotification}
        onClose={handleModalClose}
        onDismiss={handleModalDismiss}
      />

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
  )
}
