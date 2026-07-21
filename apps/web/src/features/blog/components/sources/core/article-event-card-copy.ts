export type ArticleEventCardCopy = {
  eyebrow: string
  ctaLabel: string
}

type ArticleEventCardCopyOptions = {
  isPast: boolean
  hasReplay: boolean
  eyebrow?: string
  ctaLabel?: string
}

function optionalLabel(value: string | undefined): string | undefined {
  const normalized = value?.trim()
  return normalized || undefined
}

export function getArticleEventCardCopy({
  isPast,
  hasReplay,
  eyebrow,
  ctaLabel,
}: ArticleEventCardCopyOptions): ArticleEventCardCopy {
  return {
    eyebrow:
      optionalLabel(eyebrow)
      ?? (isPast ? (hasReplay ? 'Replay disponible' : 'Événement passé') : 'Atelier lié'),
    ctaLabel:
      optionalLabel(ctaLabel)
      ?? (isPast
        ? (hasReplay ? 'Voir l’événement et le replay' : 'Revoir l’événement')
        : 'Découvrir l’atelier'),
  }
}
