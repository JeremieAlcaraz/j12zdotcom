export type MetaTextFit = {
  fontSize: number
  textLength?: number
}

type FitMetaTextOptions = {
  label: string
  preferredFontSize: number
  minFontSize: number
  maxWidth: number
}

function glyphWidthEm(character: string): number {
  if (/\s/.test(character)) return 0.32
  if (/[ilI1|.,'’:]/.test(character)) return 0.3
  if (/[mwMW@%]/.test(character)) return 0.9
  if (/[A-ZÀÂÄÇÉÈÊËÎÏÔÖÙÛÜ]/.test(character)) return 0.66
  if (/[0-9]/.test(character)) return 0.56
  if (/[-–—]/.test(character)) return 0.4
  return 0.54
}

export function estimateMetaTextWidth(label: string, fontSize: number): number {
  return [...label].reduce((width, character) => width + glyphWidthEm(character) * fontSize, 0)
}

export function fitMetaText({
  label,
  preferredFontSize,
  minFontSize,
  maxWidth,
}: FitMetaTextOptions): MetaTextFit {
  const preferredWidth = estimateMetaTextWidth(label, preferredFontSize)
  if (preferredWidth <= maxWidth) return { fontSize: preferredFontSize }

  const fittedFontSize = Math.max(minFontSize, preferredFontSize * (maxWidth / preferredWidth))
  const roundedFontSize = Math.floor(fittedFontSize * 10) / 10
  const fittedWidth = estimateMetaTextWidth(label, roundedFontSize)

  if (fittedWidth <= maxWidth) return { fontSize: roundedFontSize }

  return {
    fontSize: minFontSize,
    textLength: maxWidth,
  }
}
