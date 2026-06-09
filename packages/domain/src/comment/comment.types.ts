import type { BaseEntity } from "@jeremie/shared/base"

export type CommentTargetType = "blog" | "event"

export type CommentStatus = "pending" | "approved" | "rejected"

export const COMMENT_REACTION_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥", "✨", "🙏", "👏", "🤔"] as const

export type CommentReactionEmoji = (typeof COMMENT_REACTION_EMOJIS)[number]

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
