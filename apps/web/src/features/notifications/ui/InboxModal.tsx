import type { ReactNode } from 'react'
import type { InboxNotification, InboxNotificationIcon } from '../model/types'

import { Coffee, Heart, Sparkles, Star, X } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { inboxModalIconStyle, inboxModalStyle } from './styles'

const iconMap: Record<InboxNotificationIcon, ReactNode> = {
  heart: <Heart className="h-10 w-10 fill-current" />,
  star: <Star className="h-10 w-10 fill-current" />,
  coffee: <Coffee className="h-10 w-10" />,
  sparkles: <Sparkles className="h-10 w-10 fill-current" />,
}

export default function InboxModal({
  notification,
  onClose,
}: {
  notification: InboxNotification | null
  onClose: () => void
}) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="bg-base-100/70 fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94, y: 18 }}
            animate={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 14 }}
            transition={{ type: 'spring', damping: 25, stiffness: 340 }}
            className="text-base-content relative flex w-full max-w-[22rem] flex-col items-center rounded-[2rem] border p-8 text-center"
            style={inboxModalStyle}
            role="dialog"
            aria-modal="true"
            aria-labelledby="header-inbox-modal-title"
            onClick={event => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={onClose}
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
            <p className="text-base-content/70 mb-8 text-balance leading-relaxed">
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
