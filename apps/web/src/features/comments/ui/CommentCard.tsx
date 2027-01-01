import { getAuthorName } from '../model/authorName'
import type { CommentReactionEmoji } from '../model/reactions'
import type { CommentTargetType, PublicComment } from '../model/types'
import ReactionBar from './ReactionBar'
import ReplyComposer from './ReplyComposer'

type CommentCardProps = {
  comment: PublicComment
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

function getCardClassName(isReply: boolean) {
  return isReply ? 'rounded-2xl border border-base-300 bg-base-100/60 p-3' : 'rounded-2xl border border-base-300 bg-base-200/30 p-4'
}

export default function CommentCard({
  comment,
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
    <li className={getCardClassName(isReply)}>
      <div className="mb-3 flex items-center gap-3">
        <img
          src={comment.authorAvatar ?? '/cat-public-avatar.jpeg'}
          alt={getAuthorName(comment.authorName)}
          className="h-8 w-8 rounded-full object-cover"
        />
        <span className="text-sm font-medium text-base-content">{getAuthorName(comment.authorName)}</span>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed text-base-content">{comment.content}</p>
      <p className="mt-2 text-xs text-base-content/50">
        Publié le {formatDate(comment.createdAt)}
      </p>
      <ReactionBar
        variant="blog"
        reactions={comment.reactions ?? []}
        onReact={emoji => onReact(comment.id, emoji)}
      />

      {!isReply && (
        <ReplyComposer
          parentId={comment.id}
          targetType={targetType}
          targetRef={targetRef}
          variant="blog"
          redirectTo={redirectTo}
          captchaEnabled={captchaEnabled}
          turnstileSiteKey={turnstileSiteKey}
          onSubmitted={onReplySubmitted}
        />
      )}

      {replies.length > 0 && (
        <div className="mt-4 space-y-3 border-l border-base-300 pl-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">
            {replies.length} {replies.length > 1 ? 'réponses' : 'réponse'}
          </p>
          <ul className="space-y-3">
            {replies.map(reply => (
              <CommentCard
                key={reply.id}
                comment={reply}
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
