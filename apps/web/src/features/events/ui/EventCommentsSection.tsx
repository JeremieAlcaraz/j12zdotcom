import { useMemo } from 'react'

import { CommentsSection } from '@features/comments'

export default function EventCommentsSection({ eventSlug }: { eventSlug: string }) {
  const targetRef = useMemo(() => `events/${eventSlug}`, [eventSlug])

  return (
    <CommentsSection
      targetType="event"
      targetRef={targetRef}
      variant="event"
      emptyMessage="Aucun message pour l'instant. Lance la discussion !"
      placeholder="Une question, un merci, une astuce…"
    />
  )
}
