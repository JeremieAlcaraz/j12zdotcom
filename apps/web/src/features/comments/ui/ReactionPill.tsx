import { useCallback, useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { SmilePlus } from 'lucide-react'

import { AuthRequiredAction } from '@features/auth'

import { COMMENT_REACTIONS, type CommentReactionEmoji } from '../model/reactions'
import type { CommentsSectionVariant } from '../model/types'

type ReactionPillProps = {
  variant: CommentsSectionVariant
  onReact: (emoji: CommentReactionEmoji) => Promise<void> | void
  className?: string
}

function getTriggerClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') {
    return 'inline-flex h-8 w-8 items-center justify-center rounded-full border text-sm transition-colors hover:bg-base-100/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2'
  }

  return 'inline-flex h-8 w-8 items-center justify-center rounded-full border border-base-content/20 bg-base-100 text-base-content/75 transition-colors hover:border-base-content/30 hover:bg-base-200/80 hover:text-base-content focus:outline-none focus:ring-2 focus:ring-primary/40'
}

function getTriggerStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return {
    backgroundColor: 'transparent',
    borderColor: 'var(--card-border)',
    color: 'var(--card-text)',
  }
}

function getPickerClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') {
    return 'flex origin-top items-center gap-1 rounded-full border p-1.5 shadow-xl backdrop-blur-md'
  }

  return 'flex origin-top items-center gap-1 rounded-full border border-base-content/20 bg-base-100 p-1.5 shadow-xl backdrop-blur-md'
}

function getPickerStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return {
    backgroundColor: 'color-mix(in srgb, var(--event-card-bg) 92%, transparent)',
    borderColor: 'var(--card-border)',
  }
}

function getEmojiButtonClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') {
    return 'rounded-full p-1 transition-colors hover:bg-base-100/20 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:ring-offset-2'
  }

  return 'rounded-full p-1 transition-colors hover:bg-base-200 focus:outline-none focus:ring-2 focus:ring-primary/40'
}

export default function ReactionPill({ variant, onReact, className = '' }: ReactionPillProps) {
  const [isOpen, setIsOpen] = useState(false)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const shouldReduceMotion = useReducedMotion()

  const close = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setIsOpen(false)
  }, [])

  const open = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setIsOpen(true)
  }, [])

  const scheduleClose = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(() => setIsOpen(false), 180)
  }, [])

  useEffect(() => {
    if (!isOpen) return

    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') close()
    }

    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [close, isOpen])

  useEffect(() => () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
  }, [])

  return (
    <div
      ref={rootRef}
      className={`relative inline-flex items-center justify-center ${className}`}
      onMouseEnter={open}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        className={getTriggerClassName(variant)}
        style={getTriggerStyle(variant)}
        aria-label="Ajouter une réaction"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(value => !value)}
        onFocus={open}
      >
        <SmilePlus size={18} strokeWidth={2.25} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="absolute left-0 top-full z-50 mt-2">
            <motion.div
              initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.8, filter: 'blur(4px)' }}
              animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.9, filter: 'blur(2px)' }}
              transition={shouldReduceMotion ? { duration: 0.12 } : { type: 'spring', bounce: 0.5, duration: 0.5 }}
              className={getPickerClassName(variant)}
              style={getPickerStyle(variant)}
            >
              {COMMENT_REACTIONS.map((reaction, index) => (
                <AuthRequiredAction
                  key={reaction.id}
                  reason="comment_react"
                  onUnauthenticated="modal"
                  onAllowed={async () => {
                    await onReact(reaction.id)
                    close()
                  }}
                >
                  {({ isPending, onClick }) => (
                    <motion.button
                      type="button"
                      disabled={isPending}
                      initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5 }}
                      animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
                      transition={shouldReduceMotion ? { duration: 0.1 } : { delay: index * 0.03, type: 'spring', bounce: 0.6 }}
                      whileHover={shouldReduceMotion ? undefined : { scale: 1.35, originY: 0.2 }}
                      whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                      className={getEmojiButtonClassName(variant)}
                      aria-label={`Réagir avec ${reaction.label}`}
                      title={reaction.label}
                      onClick={event => void onClick(event)}
                    >
                      <img
                        src={reaction.imageSrc}
                        alt=""
                        aria-hidden="true"
                        className="h-8 w-8 max-w-none object-contain"
                        style={{ width: '2rem', height: '2rem', maxWidth: 'none' }}
                        decoding="async"
                      />
                    </motion.button>
                  )}
                </AuthRequiredAction>
              ))}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
