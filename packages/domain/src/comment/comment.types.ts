import type { BaseEntity } from "@jeremie/shared/base"

export type CommentTargetType = "blog" | "event"

export type CommentStatus = "pending" | "approved" | "rejected"

export type CommentRecord = BaseEntity & {
  targetType: CommentTargetType
  targetRef: string
  authorId: string
  authorName: string | null
  authorAvatar: string | null
  content: string
  status: CommentStatus
  moderationReason?: string | null
  moderatedBy?: string | null
  moderatedAt?: string | null
}

export type CreateCommentInput = {
  targetType: CommentTargetType
  targetRef: string
  authorId: string
  content: string
  status?: CommentStatus
}

export type ModerateCommentInput = {
  status: Extract<CommentStatus, "approved" | "rejected">
  moderatedBy: string
  moderationReason?: string | null
}
