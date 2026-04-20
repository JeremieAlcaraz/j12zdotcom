type EditorialStatus = 'dev' | 'draft' | 'review' | 'published'
type LegacyStatus = 'draft' | 'published' | 'archived' | 'upcoming' | 'past'
type LifecycleStatus = 'upcoming' | 'past' | 'archived' | 'active'

function isLegacyPublicStatus(status: LegacyStatus | undefined): boolean {
  return status === 'published' || status === 'upcoming'
}

function isArchivedLifecycle(lifecycleStatus: LifecycleStatus | undefined, legacyStatus: LegacyStatus | undefined): boolean {
  return lifecycleStatus === 'archived' || legacyStatus === 'archived'
}

export function isPublicContent(params: {
  editorialStatus?: EditorialStatus
  status?: LegacyStatus
  lifecycleStatus?: LifecycleStatus
}): boolean {
  if (isArchivedLifecycle(params.lifecycleStatus, params.status)) return false

  if (params.editorialStatus !== undefined) {
    return params.editorialStatus === 'published'
  }

  return isLegacyPublicStatus(params.status)
}

export function isPastEvent(params: {
  lifecycleStatus?: LifecycleStatus
  status?: LegacyStatus
  eventDate?: Date | string
  now?: Date
}): boolean {
  if (params.lifecycleStatus === 'past') return true
  if (params.lifecycleStatus === 'upcoming') return false

  if (params.status === 'past') return true
  if (params.status === 'upcoming') return false

  if (!params.eventDate) return false

  const now = params.now ?? new Date()
  const eventDate = new Date(params.eventDate)
  if (Number.isNaN(eventDate.getTime())) return false

  // marge +2h pour conserver le comportement existant
  return eventDate.getTime() + 2 * 60 * 60 * 1000 < now.getTime()
}
