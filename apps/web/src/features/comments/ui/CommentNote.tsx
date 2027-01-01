import { useState } from 'react'

import { getAuthorName } from '../model/authorName'
import type { CommentReactionEmoji } from '../model/reactions'
import type { CommentTargetType, PublicComment } from '../model/types'
import ReactionBar from './ReactionBar'
import ReplyComposer from './ReplyComposer'

const NOTE_TONES = ['lilac', 'blue', 'pale', 'sun'] as const

type CommentNoteProps = {
  comment: PublicComment
  index: number
  onReact: (commentId: string, emoji: CommentReactionEmoji) => Promise<void> | void
  targetType: CommentTargetType
  targetRef: string
  redirectTo: string
  captchaEnabled: boolean
  turnstileSiteKey?: string
  onReplySubmitted: () => Promise<void> | void
}

function formatDay(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.valueOf())) return ''
  return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(date)
}

function NoteMessage({ comment }: { comment: PublicComment }) {
  return (
    <>
      <div className="comment-note__author">
        <img src={comment.authorAvatar ?? '/cat-public-avatar.jpeg'} alt="" />
        <div>
          <b>
            {getAuthorName(comment.authorName)}
            {comment.authorIsHost && <span className="comment-note__host">Animateur</span>}
          </b>
          <time dateTime={comment.createdAt}>{formatDay(comment.createdAt)}</time>
        </div>
      </div>
      <p className="comment-note__text">{comment.content}</p>
    </>
  )
}

/** Une note du mur : le message, puis ses réponses, repliées au départ. */
export default function CommentNote({
  comment,
  index,
  onReact,
  targetType,
  targetRef,
  redirectTo,
  captchaEnabled,
  turnstileSiteKey,
  onReplySubmitted,
}: CommentNoteProps) {
  const [areRepliesOpen, setAreRepliesOpen] = useState(false)
  const replies = comment.replies ?? []
  const repliesId = `comment-replies-${comment.id}`

  return (
    <li className="comment-note" data-note-tone={NOTE_TONES[index % NOTE_TONES.length]}>
      <NoteMessage comment={comment} />

      <div className="comment-note__actions">
        <ReactionBar
          variant="event"
          reactions={comment.reactions ?? []}
          onReact={emoji => onReact(comment.id, emoji)}
        />
        <ReplyComposer
          parentId={comment.id}
          targetType={targetType}
          targetRef={targetRef}
          variant="event"
          redirectTo={redirectTo}
          captchaEnabled={captchaEnabled}
          turnstileSiteKey={turnstileSiteKey}
          onSubmitted={onReplySubmitted}
        />
      </div>

      {replies.length > 0 && (
        <>
          <button
            type="button"
            className="comment-note__toggle"
            aria-expanded={areRepliesOpen}
            aria-controls={repliesId}
            onClick={() => setAreRepliesOpen(value => !value)}
          >
            {areRepliesOpen
              ? 'Masquer'
              : replies.length > 1 ? `Lire les ${replies.length} réponses` : 'Lire la réponse'}
          </button>
          <ul id={repliesId} className="comment-note__replies" hidden={!areRepliesOpen}>
            {replies.map(reply => (
              <li key={reply.id}>
                <NoteMessage comment={reply} />
                <div className="comment-note__actions">
                  <ReactionBar
                    variant="event"
                    reactions={reply.reactions ?? []}
                    onReact={emoji => onReact(reply.id, emoji)}
                  />
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </li>
  )
}
