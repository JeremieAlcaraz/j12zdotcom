import type { CommentReactionEmoji } from './reactions'

export type CommentTargetType = 'blog' | 'event'

export type CommentStatus = 'pending' | 'approved' | 'rejected'

export type CommentReactionSummary = {
  emoji: CommentReactionEmoji
  count: number
  viewerReacted: boolean
}

export type PublicComment = {
  id: string
  authorId?: string
  authorName: string | null
  authorAvatar: string | null
  /** Calculé par le core d'après le rôle, jamais d'après le nom affiché. */
  authorIsHost?: boolean
  content: string
  createdAt: string
  status?: CommentStatus
  parentId?: string | null
  replies?: PublicComment[]
  reactions?: CommentReactionSummary[]
}

export type CommentsApiResponse = {
  success?: boolean
  data?: PublicComment[]
  count?: number
  error?: string
  reason?: string
}

export type CommentsSectionVariant = 'blog' | 'event'
