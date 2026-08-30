export type EmailCampaignEnvironment = 'development' | 'staging' | 'production'

export type EmailCampaignTargetKind = 'audience' | 'event'

export type EmailCampaignStatus =
  | 'draft'
  | 'pilot'
  | 'approved'
  | 'sending'
  | 'completed'
  | 'partial'
  | 'failed'
  | 'cancelled'

export type EmailDeliveryPhase = 'pilot' | 'final'

export type EmailDeliveryReconciliationAction = 'accepted' | 'failed-retryable' | 'skipped'

export type EmailDeliveryStatus =
  | 'pending'
  | 'accepted'
  | 'failed'
  | 'bounced'
  | 'complained'
  | 'skipped'

export type EmailCampaign = {
  id: string
  campaignKey: string
  manifestId: string
  manifestSha256: string
  subject: string
  targetKind: EmailCampaignTargetKind
  targetKey: string
  environment: EmailCampaignEnvironment
  provider?: string
  status: EmailCampaignStatus
  approvedBy?: string
  approvedAt?: Date
  audienceResolvedAt?: Date
  audienceSha256?: string
  resolvedCount: number
  expectedCount: number
  acceptedCount: number
  failedCount: number
  skippedCount: number
  historicalImport: boolean
  evidenceUrl?: string
  startedAt?: Date
  completedAt?: Date
  sendLockToken?: string
  sendLockExpiresAt?: Date
  createdAt: Date
  updatedAt: Date
}

export type EmailDelivery = {
  id: string
  campaignId: string
  userId?: string
  recipientName?: string
  recipientEmail?: string
  recipientEmailSha256: string
  phase: EmailDeliveryPhase
  idempotencyKey: string
  status: EmailDeliveryStatus
  provider?: string
  providerMessageId?: string
  attemptCount: number
  lastAttemptAt?: Date
  nextAttemptAt?: Date
  claimToken?: string
  claimedAt?: Date
  claimExpiresAt?: Date
  acceptedAt?: Date
  failedAt?: Date
  lastErrorCode?: string
  lastErrorMessage?: string
  reconciliationAction?: EmailDeliveryReconciliationAction
  reconciledBy?: string
  reconciliationReason?: string
  reconciliationEvidenceUrl?: string
  reconciledAt?: Date
  historicalImport: boolean
  createdAt: Date
  updatedAt: Date
}

export type CreateEmailCampaignInput = {
  campaignKey: string
  manifestId: string
  manifestSha256: string
  subject: string
  targetKind?: EmailCampaignTargetKind
  targetKey: string
  environment: EmailCampaignEnvironment
  audienceSha256?: string
  provider?: string
  evidenceUrl?: string
}

export type CreateEmailDeliveryInput = {
  campaignId: string
  userId?: string
  recipientName?: string
  recipientEmail?: string
  recipientEmailSha256: string
  phase: EmailDeliveryPhase
  idempotencyKey: string
  status?: 'pending' | 'skipped'
  skipReason?: string
}

export type HistoricalEmailDeliveryInput = {
  userId: string
  recipientName?: string
  recipientEmail: string
  recipientEmailSha256: string
  idempotencyKey: string
  providerMessageId: string
  acceptedAt: Date
}

export type ImportHistoricalEmailCampaignInput = {
  campaignKey: string
  manifestId: string
  manifestSha256: string
  subject: string
  targetKind: EmailCampaignTargetKind
  targetKey: string
  environment: EmailCampaignEnvironment
  provider: string
  evidenceUrl: string
  approvedBy: string
  approvedAt: Date
  startedAt: Date
  completedAt: Date
  deliveries: HistoricalEmailDeliveryInput[]
}

export type ImportHistoricalEmailCampaignResult = {
  campaign: EmailCampaign
  createdDeliveries: number
  existingDeliveries: number
}

export type EmailCampaignAudit = {
  campaign: EmailCampaign
  counts: Record<EmailDeliveryStatus, number>
  retryable: number
  staleClaims: number
  uncertainClaims: Array<{
    deliveryId: string
    recipientEmailSha256: string
    phase: EmailDeliveryPhase
    provider?: string
    attemptCount: number
    lastAttemptAt?: Date
    claimedAt?: Date
    claimExpiresAt: Date
  }>
  recentErrors: Array<{
    deliveryId: string
    recipientEmailSha256: string
    attemptCount: number
    errorCode?: string
    errorMessage?: string
    failedAt?: Date
  }>
}

export interface EmailCampaignRepository {
  create(input: CreateEmailCampaignInput): Promise<EmailCampaign>
  findByKey(
    campaignKey: string,
    environment: EmailCampaignEnvironment
  ): Promise<EmailCampaign | null>
  findById(campaignId: string): Promise<EmailCampaign | null>
  createDeliveries(
    inputs: CreateEmailDeliveryInput[]
  ): Promise<{ created: number; existing: number }>
  importHistorical(
    input: ImportHistoricalEmailCampaignInput
  ): Promise<ImportHistoricalEmailCampaignResult>
  findDeliveryByIdempotencyKey(idempotencyKey: string): Promise<EmailDelivery | null>
  claimNextDelivery(input: {
    campaignId: string
    phase: EmailDeliveryPhase
    claimToken: string
    claimExpiresAt: Date
    now: Date
  }): Promise<EmailDelivery | null>
  markDeliveryAccepted(input: {
    deliveryId: string
    claimToken: string
    provider: string
    providerMessageId?: string
    acceptedAt: Date
  }): Promise<EmailDelivery>
  markDeliveryFailed(input: {
    deliveryId: string
    claimToken: string
    provider?: string
    errorCode: string
    errorMessage: string
    failedAt: Date
    nextAttemptAt?: Date
  }): Promise<EmailDelivery>
  reconcileStaleDelivery(input: {
    campaignId: string
    deliveryId: string
    action: EmailDeliveryReconciliationAction
    actor: string
    reason: string
    evidenceUrl: string
    provider?: string
    providerMessageId?: string
    now: Date
  }): Promise<EmailDelivery | null>
  approveCampaign(input: {
    campaignId: string
    approvedBy: string
    approvedAt: Date
  }): Promise<EmailCampaign | null>
  setCampaignStatus(input: {
    campaignId: string
    status: EmailCampaignStatus
    startedAt?: Date
    completedAt?: Date
  }): Promise<EmailCampaign>
  acquireSendLock(input: {
    campaignId: string
    lockToken: string
    lockExpiresAt: Date
    now: Date
  }): Promise<boolean>
  renewSendLock(input: {
    campaignId: string
    lockToken: string
    lockExpiresAt: Date
    now: Date
  }): Promise<boolean>
  releaseSendLock(campaignId: string, lockToken: string): Promise<void>
  refreshCounts(campaignId: string): Promise<EmailCampaign>
  getAudit(campaignId: string, now: Date): Promise<EmailCampaignAudit>
}
