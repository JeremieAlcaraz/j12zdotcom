export type MeetingIntelligenceProviderName = string

export type MeetingReportStatus = 'pending' | 'available' | 'not-found' | 'failed' | 'archived'

export type MeetingReportRecord = {
  eventSlug: string
  provider: MeetingIntelligenceProviderName
  externalMeetingId?: string
  platform: string
  platformMeetingId: string
  title: string
  status: MeetingReportStatus
  reportUrl?: string
  transcriptAvailable?: boolean
  summaryAvailable?: boolean
  recordingAvailable?: boolean
  scheduledStartAt?: Date
  scheduledEndAt?: Date
  startedAt?: Date
  endedAt?: Date
  attemptCount: number
  nextRetryAt?: Date
  lastError?: string
  createdAt?: Date
  updatedAt?: Date
  syncedAt?: Date
  metadata?: Record<string, unknown>
}

export type MeetingReportSyncCandidate = {
  eventSlug: string
  provider: MeetingIntelligenceProviderName
  title: string
  platform: string
  platformMeetingId: string
  meetingUrl: string
  scheduledStartAt: Date
  scheduledEndAt?: Date
  attemptCount: number
}

export type AvailableMeetingReportInput = {
  externalMeetingId: string
  title: string
  reportUrl?: string
  transcriptAvailable?: boolean
  summaryAvailable?: boolean
  recordingAvailable?: boolean
  startedAt?: Date
  endedAt?: Date
  metadata?: Record<string, unknown>
}

export interface MeetingReportRepository {
  findDueCandidates(input: {
    now: Date
    initialDelayMs: number
    defaultProvider?: string
    limit: number
  }): Promise<MeetingReportSyncCandidate[]>

  markAvailable(candidate: MeetingReportSyncCandidate, report: AvailableMeetingReportInput): Promise<void>

  markAttempt(candidate: MeetingReportSyncCandidate, input: {
    status: 'pending' | 'not-found' | 'failed'
    attemptCount: number
    nextRetryAt?: Date
    lastError?: string
  }): Promise<void>

  findByEvent(eventSlug: string): Promise<MeetingReportRecord[]>
}
