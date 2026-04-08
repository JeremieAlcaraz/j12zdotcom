import type {
  CommentRecord,
  CommentStatus,
  CommentTargetType,
  CreateCommentInput,
  ModerateCommentInput,
} from "./comment.types"

export interface CommentRepository {
  create(input: CreateCommentInput): Promise<CommentRecord>
  getById(id: string): Promise<CommentRecord | null>
  listApprovedByTarget(targetType: CommentTargetType, targetRef: string): Promise<CommentRecord[]>
  listByStatus(status: CommentStatus, limit?: number): Promise<CommentRecord[]>
  moderate(id: string, input: ModerateCommentInput): Promise<CommentRecord | null>
}
