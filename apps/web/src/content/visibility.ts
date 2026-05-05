type EditorialStatus = 'dev' | 'draft' | 'review' | 'published'
type LifecycleStatus = 'upcoming' | 'past' | 'archived' | 'active'

const PREVIEW_EDITORIAL_STATUSES: EditorialStatus[] = ['dev', 'draft', 'review', 'published']

function canPreviewEditorialContent(): boolean {
  return import.meta.env.DEV
}

export function isPublicContent(params: {
  editorialStatus?: EditorialStatus
  lifecycleStatus?: LifecycleStatus
}): boolean {
  if (params.lifecycleStatus === 'archived') return false

  if (canPreviewEditorialContent()) {
    return params.editorialStatus !== undefined
      && PREVIEW_EDITORIAL_STATUSES.includes(params.editorialStatus)
  }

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
