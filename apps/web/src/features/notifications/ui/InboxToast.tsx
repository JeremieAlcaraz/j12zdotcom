import { Check } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { inboxToastStyle } from './styles'

export default function InboxToast({ message }: { message: string | null }) {
  const reduceMotion = useReducedMotion()

  return (
    <AnimatePresence>
      {message && (
        <motion.div
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 32, scale: 0.96 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.96 }}
          transition={{ type: 'spring', damping: 22, stiffness: 380 }}
          className="fixed bottom-[calc(2rem+var(--site-tabs-space,0px))] left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2.5 rounded-full border px-5 py-3 text-sm font-medium"
          style={inboxToastStyle}
          role="status"
        >
          <span
            className="bg-primary/20 flex h-5 w-5 items-center justify-center rounded-full"
            aria-hidden="true"
          >
            <Check className="text-primary h-3.5 w-3.5" strokeWidth={3} />
          </span>
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
