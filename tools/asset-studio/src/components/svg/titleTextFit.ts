import { estimateMetaTextWidth } from './metaTextFit'

export type TitleTextFit = {
  lines: string[]
  fontSize: number
  textLengths?: Array<number | undefined>
}

type FitTitleTextOptions = {
  title: string
  preferredFontSize: number
  minFontSize: number
  maxWidth: number
  maxLines: number
}

function findLines(words: string[], fontSize: number, maxWidth: number, maxLines: number): string[] | null {
  function visit(start: number, linesLeft: number): string[] | null {
    if (start === words.length) return []
    if (linesLeft === 0) return null

    for (let end = words.length; end > start; end -= 1) {
      const line = words.slice(start, end).join(' ')
      if (estimateMetaTextWidth(line, fontSize) > maxWidth) continue
      const remaining = visit(end, linesLeft - 1)
      if (remaining) return [line, ...remaining]
    }

    return null
  }

  return visit(0, maxLines)
}

function findBalancedLines(words: string[], fontSize: number, maxLines: number): string[] {
  let bestLines = [words.join(' ')]
  let bestMaxWidth = Number.POSITIVE_INFINITY

  function visit(start: number, linesLeft: number, lines: string[]): void {
    if (start === words.length) {
      const maxLineWidth = Math.max(...lines.map(line => estimateMetaTextWidth(line, fontSize)))
      if (maxLineWidth < bestMaxWidth) {
        bestLines = lines
        bestMaxWidth = maxLineWidth
      }
      return
    }
    if (linesLeft === 0) return

    for (let end = start + 1; end <= words.length; end += 1) {
      visit(end, linesLeft - 1, [...lines, words.slice(start, end).join(' ')])
    }
  }

  visit(0, maxLines, [])
  return bestLines
}

export function fitTitleText({
  title,
  preferredFontSize,
  minFontSize,
  maxWidth,
  maxLines,
}: FitTitleTextOptions): TitleTextFit {
  const words = title.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return { lines: [], fontSize: preferredFontSize }

  for (let fontSize = preferredFontSize; fontSize >= minFontSize; fontSize -= 1) {
    const lines = findLines(words, fontSize, maxWidth, maxLines)
    if (lines) return { lines, fontSize }
  }

  const lines = findBalancedLines(words, minFontSize, maxLines)
  const textLengths = lines.map(line => (
    estimateMetaTextWidth(line, minFontSize) > maxWidth ? maxWidth : undefined
  ))

  return {
    lines,
    fontSize: minFontSize,
    textLengths: textLengths.some(Boolean) ? textLengths : undefined,
  }
}
