export type ArticleEventCardCopy = {
  eyebrow: string
  statusLabel: 'BIENTÔT' | 'TERMINÉ'
  ctaLabel: string
}

type ArticleEventCardCopyOptions = {
  isPast: boolean
  eyebrow?: string
  ctaLabel?: string
}

function optionalLabel(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized || undefined
}

export function getArticleEventCardCopy({
  isPast,
  eyebrow,
  ctaLabel,
}: ArticleEventCardCopyOptions): ArticleEventCardCopy {
  return {
    eyebrow: optionalLabel(eyebrow) ?? 'Événement lié',
    statusLabel: isPast ? 'TERMINÉ' : 'BIENTÔT',
    ctaLabel: optionalLabel(ctaLabel) ?? (isPast ? 'Voir le replay' : 'Découvrir l’atelier'),
  }
}
