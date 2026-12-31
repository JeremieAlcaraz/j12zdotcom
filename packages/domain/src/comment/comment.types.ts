import type { BaseEntity } from "@jeremie/shared/base"

export type CommentTargetType = "blog" | "event"

export type CommentStatus = "pending" | "approved" | "rejected"

export const COMMENT_REACTION_IDS = ["like", "love", "haha", "wow", "support"] as const

/**
 * @deprecated Prefer COMMENT_REACTION_IDS. Kept as a compatibility alias for
 * existing comment reaction code paths that still name the field `emoji`.
 */
export const COMMENT_REACTION_EMOJIS = COMMENT_REACTION_IDS

export type CommentReactionEmoji = (typeof COMMENT_REACTION_IDS)[number]

export type CommentReactionSummary = {
  emoji: CommentReactionEmoji
  count: number
  viewerReacted: boolean
}

export type CommentReactionRecord = BaseEntity & {
  commentId: string
  userId: string
  emoji: CommentReactionEmoji
}

export type CommentReplyRecord = Omit<CommentRecord, "replies">

export type CommentRecord = BaseEntity & {
  targetType: CommentTargetType
  targetRef: string
  parentId?: string | null
  authorId: string
  authorName: string | null
  authorAvatar: string | null
  /** Vrai seulement si l'auteur est admin ; calculé dans la requête, le rôle ne sort pas. */
  authorIsHost: boolean
  content: string
  status: CommentStatus
  replies?: CommentReplyRecord[]
  reactions?: CommentReactionSummary[]
  moderationReason?: string | null
  moderatedBy?: string | null
  moderatedAt?: string | null
}

export type CreateCommentInput = {
  targetType: CommentTargetType
  targetRef: string
  parentId?: string | null
  authorId: string
  content: string
  status?: CommentStatus
}

export type ModerateCommentInput = {
  status: Extract<CommentStatus, "approved" | "rejected">
  moderatedBy: string
  moderationReason?: string | null
}

export type ToggleCommentReactionInput = {
  commentId: string
  userId: string
  emoji: CommentReactionEmoji
}

export type ToggleCommentReactionResult = {
  commentId: string
  emoji: CommentReactionEmoji
  active: boolean
  reactions: CommentReactionSummary[]
}
