import type { CSSProperties } from 'react'

import type { CommentReactionEmoji } from '../model/reactions'
import type { CommentTargetType, CommentsSectionVariant, PublicComment } from '../model/types'
import ReactionBar from './ReactionBar'
import ReplyComposer from './ReplyComposer'

type CommentCardProps = {
  comment: PublicComment
  variant: CommentsSectionVariant
  formatDate: (value: string) => string
  onReact: (commentId: string, emoji: CommentReactionEmoji) => Promise<void> | void
  targetType: CommentTargetType
  targetRef: string
  redirectTo: string
  captchaEnabled: boolean
  turnstileSiteKey?: string
  onReplySubmitted: () => Promise<void> | void
  isReply?: boolean
}

function getCardClassName(variant: CommentsSectionVariant, isReply: boolean) {
  if (variant === 'event') return isReply ? 'rounded-2xl border p-3' : 'rounded-2xl border p-4'
  return isReply ? 'rounded-2xl border border-base-300 bg-base-100/60 p-3' : 'rounded-2xl border border-base-300 bg-base-200/30 p-4'
}

function getCardStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)' }
}

function getAuthorClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'text-sm font-medium'
  return 'text-sm font-medium text-base-content'
}

function getContentClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'whitespace-pre-wrap text-sm leading-relaxed'
  return 'whitespace-pre-wrap text-sm leading-relaxed text-base-content'
}

function getDateClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-2 text-xs'
  return 'mt-2 text-xs text-base-content/50'
}

function getDateStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { color: 'var(--card-text-muted)' }
}

function getRepliesWrapperClassName(variant: CommentsSectionVariant) {
  if (variant === 'event') return 'mt-4 space-y-3 border-l pl-4'
  return 'mt-4 space-y-3 border-l border-base-300 pl-4'
}

function getRepliesWrapperStyle(variant: CommentsSectionVariant): CSSProperties | undefined {
  if (variant !== 'event') return undefined
  return { borderColor: 'var(--card-border)' }
}

export default function CommentCard({
  comment,
  variant,
  formatDate,
  onReact,
  targetType,
  targetRef,
  redirectTo,
  captchaEnabled,
  turnstileSiteKey,
  onReplySubmitted,
  isReply = false,
}: CommentCardProps) {
  const replies = isReply ? [] : (comment.replies ?? [])

  return (
    <li className={getCardClassName(variant, isReply)} style={getCardStyle(variant)}>
      <div className="mb-3 flex items-center gap-3">
        <img
          src={comment.authorAvatar ?? '/cat-public-avatar.jpeg'}
          alt={comment.authorName ?? 'Anonyme'}
          className="h-8 w-8 rounded-full object-cover"
        />
        <span className={getAuthorClassName(variant)}>{comment.authorName ?? 'Anonyme'}</span>
      </div>
      <p className={getContentClassName(variant)}>{comment.content}</p>
      <p className={getDateClassName(variant)} style={getDateStyle(variant)}>
        Publié le {formatDate(comment.createdAt)}
      </p>
      <ReactionBar
        variant={variant}
        reactions={comment.reactions ?? []}
        onReact={emoji => onReact(comment.id, emoji)}
      />

      {!isReply && (
        <ReplyComposer
          parentId={comment.id}
          targetType={targetType}
          targetRef={targetRef}
          variant={variant}
          redirectTo={redirectTo}
          captchaEnabled={captchaEnabled}
          turnstileSiteKey={turnstileSiteKey}
          onSubmitted={onReplySubmitted}
        />
      )}

      {replies.length > 0 && (
        <div className={getRepliesWrapperClassName(variant)} style={getRepliesWrapperStyle(variant)}>
          <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">
            {replies.length} {replies.length > 1 ? 'réponses' : 'réponse'}
          </p>
          <ul className="space-y-3">
            {replies.map(reply => (
              <CommentCard
                key={reply.id}
                comment={reply}
                variant={variant}
                formatDate={formatDate}
                onReact={onReact}
                targetType={targetType}
                targetRef={targetRef}
                redirectTo={redirectTo}
                captchaEnabled={captchaEnabled}
                turnstileSiteKey={turnstileSiteKey}
                onReplySubmitted={onReplySubmitted}
                isReply
              />
            ))}
          </ul>
        </div>
      )}
    </li>
  )
}
