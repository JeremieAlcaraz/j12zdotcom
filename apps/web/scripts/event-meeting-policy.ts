export const EVENT_MEETING_ACCESS_TYPES = ['open', 'trusted', 'restricted'] as const

export type EventMeetingAccessType = (typeof EVENT_MEETING_ACCESS_TYPES)[number]

export type EventMeetingPolicy = {
  accessType: EventMeetingAccessType | undefined
  autoRecord: boolean | undefined
}

function isEventMeetingAccessType(value: unknown): value is EventMeetingAccessType {
  return EVENT_MEETING_ACCESS_TYPES.includes(value as EventMeetingAccessType)
}

/**
 * Online events default to frictionless admission and automatic recording.
 * Explicit per-event values remain available for sensitive sessions.
 */
export function resolveEventMeetingPolicy(input: {
  mode: unknown
  meeting?: {
    accessType?: unknown
    autoRecord?: unknown
  }
}): EventMeetingPolicy {
  if (input.mode !== 'en-ligne') {
    return { accessType: undefined, autoRecord: undefined }
  }

  return {
    accessType: isEventMeetingAccessType(input.meeting?.accessType)
      ? input.meeting.accessType
      : 'open',
    autoRecord: typeof input.meeting?.autoRecord === 'boolean'
      ? input.meeting.autoRecord
      : true,
  }
}
