import { useMemo } from 'react'

import { AuthGateProvider } from '@features/auth'
import { CommentsSection } from '@features/comments'

export default function BlogCommentsSection({ slug }: { slug: string }) {
  const targetRef = useMemo(() => `blog/${slug}`, [slug])

  return (
    <AuthGateProvider>
      <CommentsSection
        targetType="blog"
        targetRef={targetRef}
        variant="blog"
        emptyMessage="Aucun commentaire pour le moment."
        placeholder="Partage ton retour en restant bienveillant 💛"
        showCharacterCount
      />
    </AuthGateProvider>
  )
}
