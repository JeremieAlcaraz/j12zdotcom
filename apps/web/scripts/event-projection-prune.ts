export type ProjectedEventForPrune = {
  id: string
  eventMeetingUrl?: string | null
  eventCalendarEventId?: string | null
}

export type EventProjectionPruneResult = {
  deleted: string[]
  failed: Array<{ id: string; stage: 'meeting' | 'projection'; error: string }>
}

export async function pruneStaleEventProjections(input: {
  projectedEvents: ProjectedEventForPrune[]
  selectedEventIds: Iterable<string>
  removeProjection: (id: string) => Promise<void>
  reconcileMeeting?: (id: string) => Promise<{ ok: boolean; error?: string }>
}): Promise<EventProjectionPruneResult> {
  const selected = new Set(input.selectedEventIds)
  const staleEvents = input.projectedEvents
    .filter(event => !selected.has(event.id))
    .sort((left, right) => left.id.localeCompare(right.id))
  const result: EventProjectionPruneResult = { deleted: [], failed: [] }

  for (const event of staleEvents) {
    const hasMeetingData = Boolean(event.eventCalendarEventId || event.eventMeetingUrl)
    if (hasMeetingData && input.reconcileMeeting) {
      const meetingResult = await input.reconcileMeeting(event.id)
      if (!meetingResult.ok) {
        result.failed.push({
          id: event.id,
          stage: 'meeting',
          error: meetingResult.error ?? 'meeting reconciliation failed',
        })
        continue
      }
    }

    try {
      await input.removeProjection(event.id)
      result.deleted.push(event.id)
    } catch (error) {
      result.failed.push({
        id: event.id,
        stage: 'projection',
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  return result
}
