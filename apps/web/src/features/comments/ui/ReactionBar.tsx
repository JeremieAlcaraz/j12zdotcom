import type { CSSProperties } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import { AuthRequiredAction } from '@features/auth'

import type { CommentReactionEmoji } from '../model/reactions'
import type { CommentReactionSummary, CommentsSectionVariant } from '../model/types'
import ReactionPill from './ReactionPill'

type ReactionBarProps = {
  reactions: CommentReactionSummary[]
  variant: CommentsSectionVariant
  onReact: (emoji: CommentReactionEmoji) => Promise<void> | void
}

function getBadgeClassName(reaction: CommentReactionSummary, variant: CommentsSectionVariant) {
  const base = 'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-primary/40'

  if (variant === 'event') {
    return reaction.viewerReacted
      ? `${base} bg-base-100/20`
      : `${base} bg-base-100/5 hover:bg-base-100/15`
  }

  return reaction.viewerReacted
    ? `${base} border-primary/50 bg-primary/15 text-primary hover:bg-primary/20`
    : `${base} border-base-content/20 bg-base-100 text-base-content/80 hover:border-base-content/30 hover:bg-base-200/80`
}

function getBadgeStyle(reaction: CommentReactionSummary, variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return {
    backgroundColor: reaction.viewerReacted
      ? 'color-mix(in srgb, var(--event-join-btn-bg) 16%, transparent)'
      : 'color-mix(in srgb, var(--event-card-bg) 88%, var(--card-text) 12%)',
    borderColor: reaction.viewerReacted ? 'var(--event-join-btn-bg)' : 'var(--card-border)',
    color: reaction.viewerReacted ? 'var(--event-join-btn-bg)' : 'var(--card-text)',
  }
}

export default function ReactionBar({ reactions, variant, onReact }: ReactionBarProps) {
  const shouldReduceMotion = useReducedMotion()
  const visibleReactions = reactions.filter(reaction => reaction.count > 0)

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      <AnimatePresence initial={false}>
        {visibleReactions.map(reaction => (
          <AuthRequiredAction
            key={reaction.emoji}
            reason="comment_react"
            onUnauthenticated="modal"
            onAllowed={() => onReact(reaction.emoji)}
          >
            {({ isPending, onClick }) => (
              <motion.button
                type="button"
                disabled={isPending}
                initial={shouldReduceMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                animate={shouldReduceMotion ? { opacity: 1 } : { scale: 1, opacity: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { scale: 0.5, opacity: 0 }}
                whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
                transition={shouldReduceMotion ? { duration: 0.1 } : { type: 'spring', bounce: 0.5 }}
                className={getBadgeClassName(reaction, variant)}
                style={getBadgeStyle(reaction, variant)}
                aria-pressed={reaction.viewerReacted}
                aria-label={`${reaction.viewerReacted ? 'Retirer' : 'Ajouter'} la réaction ${reaction.emoji}`}
                onClick={event => void onClick(event)}
              >
                <span className="text-base leading-none" aria-hidden="true">{reaction.emoji}</span>
                <span>{reaction.count}</span>
              </motion.button>
            )}
          </AuthRequiredAction>
        ))}
      </AnimatePresence>

      <ReactionPill variant={variant} onReact={onReact} />
    </div>
  )
}
