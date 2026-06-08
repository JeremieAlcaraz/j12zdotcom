import { useMemo } from 'react'

import { CommentsSection } from '@features/comments'

export default function EventCommentsSection({ eventSlug }: { eventSlug: string }) {
  const targetRef = useMemo(() => `events/${eventSlug}`, [eventSlug])

  return (
    <CommentsSection
      targetType="event"
      targetRef={targetRef}
      variant="event"
      emptyMessage="Pas encore de commentaires approuvés. Soyez le premier à dire bonjour !"
      placeholder="Partage ton retour sur l'événement"
    />
  )
}
