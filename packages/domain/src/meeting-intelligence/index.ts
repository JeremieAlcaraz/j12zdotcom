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

export type MeetingWebhookDeliveryInput = {
  provider: MeetingIntelligenceProviderName
  deliveryId: string
  eventType: 'meeting.started' | 'report.ready'
  externalMeetingId: string
  platform: string
  platformMeetingId: string
  title: string
  reportUrl?: string
  startedAt?: Date
  endedAt?: Date
  transcriptAvailable?: boolean
  summaryAvailable?: boolean
  recordingAvailable?: boolean
  metadata?: Record<string, unknown>
  payloadSha256: string
  defaultProvider?: string
}

export type MeetingWebhookIngestResult = {
  status: 'processed' | 'unmatched' | 'duplicate'
  eventSlug?: string
}

export interface MeetingReportRepository {
  ingestWebhookDelivery(input: MeetingWebhookDeliveryInput): Promise<MeetingWebhookIngestResult>
  findByEvent(eventSlug: string): Promise<MeetingReportRecord[]>
}
