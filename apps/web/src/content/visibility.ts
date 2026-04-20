type EditorialStatus = 'dev' | 'draft' | 'review' | 'published'
type LifecycleStatus = 'upcoming' | 'past' | 'archived' | 'active'

export function isPublicContent(params: {
  editorialStatus?: EditorialStatus
  lifecycleStatus?: LifecycleStatus
}): boolean {
  if (params.lifecycleStatus === 'archived') return false
  return params.editorialStatus === 'published'
}

export function isPastEvent(params: {
  lifecycleStatus?: LifecycleStatus
  eventDate?: Date | string
  now?: Date
}): boolean {
  if (params.lifecycleStatus === 'past') return true
  if (params.lifecycleStatus === 'upcoming') return false

  if (!params.eventDate) return false

  const now = params.now ?? new Date()
  const eventDate = new Date(params.eventDate)
  if (Number.isNaN(eventDate.getTime())) return false

  // marge +2h pour conserver le comportement existant
  return eventDate.getTime() + 2 * 60 * 60 * 1000 < now.getTime()
}
