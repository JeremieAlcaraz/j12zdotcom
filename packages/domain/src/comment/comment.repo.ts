import type {
  CommentReactionSummary,
  CommentRecord,
  CommentStatus,
  CommentTargetType,
  CreateCommentInput,
  ModerateCommentInput,
  ToggleCommentReactionInput,
  ToggleCommentReactionResult,
} from "./comment.types"

export interface CommentRepository {
  create(input: CreateCommentInput): Promise<CommentRecord>
  getById(id: string): Promise<CommentRecord | null>
  listApprovedByTarget(targetType: CommentTargetType, targetRef: string, viewerId?: string | null): Promise<CommentRecord[]>
  listByStatus(status: CommentStatus, limit?: number): Promise<CommentRecord[]>
  moderate(id: string, input: ModerateCommentInput): Promise<CommentRecord | null>
  toggleReaction(input: ToggleCommentReactionInput): Promise<ToggleCommentReactionResult>
  listReactionSummaryByCommentIds(commentIds: string[], viewerId?: string | null): Promise<Record<string, CommentReactionSummary[]>>
}
