import type { MouseEvent, ReactNode } from 'react'
import type { InboxNotification, InboxNotificationIcon } from '../model/types'

import { CheckCheck, Coffee, Heart, Sparkles, Star, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import {
  inboxHeaderStyle,
  inboxIconBubbleStyle,
  inboxPopoverStyle,
  inboxReadItemStyle,
  inboxUnreadItemStyle,
} from './styles'

const iconMap: Record<InboxNotificationIcon, ReactNode> = {
  heart: <Heart className="h-4 w-4 fill-current" />,
  star: <Star className="h-4 w-4 fill-current" />,
  coffee: <Coffee className="h-4 w-4" />,
  sparkles: <Sparkles className="h-4 w-4 fill-current" />,
}

interface InboxPopoverProps {
  id: string
  isOpen: boolean
  notifications: InboxNotification[]
  unreadCount: number
  expandedId: string | null
  onNotificationSelect: (notification: InboxNotification) => void
  onMarkAllAsRead: () => void
  onDelete: (id: string) => void
  onAction: (notification: InboxNotification) => void
}

export default function InboxPopover({
  id,
  isOpen,
  notifications,
  unreadCount,
  expandedId,
  onNotificationSelect,
  onMarkAllAsRead,
  onDelete,
  onAction,
}: InboxPopoverProps) {
  const reduceMotion = useReducedMotion()

  const handleMarkAllAsRead = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation()
    onMarkAllAsRead()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 340, damping: 25 }}
          id={id}
          className="text-base-content fixed right-2 top-20 z-50 flex max-h-[min(32rem,calc(100vh-6rem))] w-[min(24rem,calc(100vw-1rem))] flex-col overflow-hidden rounded-[1.5rem] border sm:absolute sm:right-0 sm:top-full sm:mt-3"
          style={inboxPopoverStyle}
          role="dialog"
          aria-labelledby={`${id}-title`}
        >
          <div
            className="flex items-center justify-between border-b px-5 py-4"
            style={inboxHeaderStyle}
          >
            <div>
              <h2 id={`${id}-title`} className="text-base font-semibold tracking-tight">
                Inbox
              </h2>
              <p className="text-base-content/55 text-xs">Des petits mots pour garder le cap.</p>
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="btn btn-ghost btn-xs text-[var(--ds-primary-ink)] rounded-full"
                aria-label={`Marquer ${unreadCount} messages comme lus`}
              >
                <CheckCheck className="h-3.5 w-3.5" />
                Tout lire
              </button>
            )}
          </div>

          <div className="overflow-y-auto p-3">
            {notifications.length === 0 ? (
              <div className="text-base-content/50 flex flex-col items-center py-12 text-center">
                <Heart className="text-base-content/25 mb-2 h-8 w-8" strokeWidth={1.4} />
                <p>Ta boîte est vide.</p>
              </div>
            ) : (
              <ul className="space-y-1.5">
                <AnimatePresence mode="popLayout">
                  {notifications.map(notification => {
                    const isExpanded = expandedId === notification.id

                    return (
                      <motion.li
                        layout
                        key={notification.id}
                        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
                        exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
                        className={`group relative rounded-2xl transition ${
                          notification.isRead ? 'opacity-75 hover:opacity-100' : ''
                        }`}
                        style={notification.isRead ? inboxReadItemStyle : inboxUnreadItemStyle}
                      >
                        <button
                          type="button"
                          onClick={() => onNotificationSelect(notification)}
                          className="focus-visible:ring-primary flex w-full items-start gap-3 rounded-2xl p-3 pr-11 text-left focus:outline-none focus-visible:ring-2"
                          aria-expanded={
                            notification.actionType === 'expand' ? isExpanded : undefined
                          }
                          aria-haspopup={notification.actionType === 'modal' ? 'dialog' : undefined}
                        >
                          <span
                            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-transform group-hover:scale-105"
                            style={inboxIconBubbleStyle}
                            aria-hidden="true"
                          >
                            {iconMap[notification.icon]}
                          </span>

                          <span className="min-w-0 flex-1">
                            <span className="mb-0.5 flex items-start justify-between gap-3">
                              <span
                                className={`truncate text-sm ${notification.isRead ? 'font-medium' : 'font-semibold'}`}
                              >
                                {notification.title}
                              </span>
                              <span className="text-base-content/45 mt-0.5 shrink-0 text-[0.68rem] font-medium">
                                {notification.timeLabel}
                              </span>
                            </span>

                            <span
                              className={`text-base-content/70 block text-sm leading-snug ${isExpanded ? '' : 'line-clamp-2'}`}
                            >
                              {notification.message}
                            </span>
                          </span>

                          {!notification.isRead && (
                            <span
                              className="bg-primary mt-2.5 h-2 w-2 shrink-0 rounded-full shadow-sm"
                              aria-hidden="true"
                            />
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(notification.id)}
                          className="btn btn-ghost btn-circle btn-xs hover:text-[var(--ds-primary-ink)] absolute right-2 top-2 opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                          aria-label={`Supprimer ${notification.title}`}
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>

                        <AnimatePresence>
                          {isExpanded && notification.expandedMessage && (
                            <motion.div
                              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                              animate={
                                reduceMotion ? { opacity: 1 } : { opacity: 1, height: 'auto' }
                              }
                              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                              className="overflow-hidden px-16 pb-3"
                            >
                              <p className="text-base-content/65 mb-3 text-sm leading-snug">
                                {notification.expandedMessage}
                              </p>
                              {notification.actionLabel && (
                                <button
                                  type="button"
                                  onClick={() => onAction(notification)}
                                  className="btn btn-outline btn-primary btn-xs rounded-xl"
                                >
                                  {notification.actionLabel}
                                </button>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
