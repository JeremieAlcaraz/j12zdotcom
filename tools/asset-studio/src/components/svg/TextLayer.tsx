import { estimateMetaTextWidth } from './metaTextFit'
import { fitTitleText } from './titleTextFit'

interface TextLayerProps {
  title: string
  eventType?: string
  // Zone texte : droite du cover, après la mascotte
  x?: number
  y?: number
  maxWidth?: number
  titleFontSize?: number
  minTitleFontSize?: number
  maxTitleLines?: number
  typeFontSize?: number
}

function buildWavyUnderlinePath(x: number, y: number, width: number, waves = 7, amplitude = 4): string {
  if (width <= 0) return ''
  const step = width / waves
  let path = `M ${x} ${y}`
  for (let i = 0; i < waves; i += 1) {
    const cx1 = x + i * step + step * 0.25
    const cx2 = x + i * step + step * 0.75
    const ex = x + (i + 1) * step
    path += ` C ${cx1} ${y - amplitude}, ${cx2} ${y + amplitude}, ${ex} ${y}`
  }
  return path
}

export function TextLayer({
  title,
  eventType,
  x = 360,
  y = 200,
  maxWidth = 760,
  titleFontSize = 72,
  minTitleFontSize = 56,
  maxTitleLines = 3,
  typeFontSize = 22,
}: TextLayerProps) {
  const titleFit = fitTitleText({
    title,
    preferredFontSize: titleFontSize,
    minFontSize: minTitleFontSize,
    maxWidth,
    maxLines: maxTitleLines,
  })
  const lineHeight = titleFit.fontSize * 1.15
  const lastLine = titleFit.lines[titleFit.lines.length - 1] ?? ''
  const lastLineWidth = estimateMetaTextWidth(lastLine, titleFit.fontSize)
  const waveWidth = Math.min(maxWidth - 20, Math.max(160, lastLineWidth))
  const waveX = x + 2
  const waveY = y + (titleFit.lines.length - 1) * lineHeight + titleFit.fontSize + 10
  const waveCount = Math.max(4, Math.round(waveWidth / 70))

  return (
    <g
      id="text"
      data-title-zone-width={maxWidth}
      data-title-font-size={titleFit.fontSize}
      data-title-lines={titleFit.lines.length}
    >
      {/* Badge type événement */}
      {eventType && (
        <g transform={`translate(${x}, ${y - 52})`}>
          <rect
            x={0}
            y={0}
            width={eventType.length * typeFontSize * 0.62 + 32}
            height={typeFontSize + 16}
            rx={20}
            fill="#f472b6"
            opacity="0.9"
          />
          <text
            x={16}
            y={typeFontSize + 4}
            fill="#ffffff"
            fontSize={typeFontSize}
            fontFamily="system-ui, sans-serif"
            fontWeight="700"
            letterSpacing={1}
          >
            {eventType}
          </text>
        </g>
      )}

      {/* Titre — multilignes */}
      {titleFit.lines.map((line, i) => (
        <text
          key={i}
          x={x}
          y={y + i * lineHeight}
          fill="#3b1f6e"
          fontSize={titleFit.fontSize}
          fontFamily="system-ui, sans-serif"
          fontWeight="800"
          dominantBaseline="hanging"
          textLength={titleFit.textLengths?.[i]}
          lengthAdjust={titleFit.textLengths?.[i] ? 'spacingAndGlyphs' : undefined}
          data-estimated-width={Math.round(estimateMetaTextWidth(line, titleFit.fontSize) * 10) / 10}
        >
          {line}
        </text>
      ))}

      {titleFit.lines.length > 0 && (
        <path
          d={buildWavyUnderlinePath(waveX, waveY, waveWidth, waveCount, 4)}
          fill="none"
          stroke="#f472b6"
          strokeWidth={4}
          strokeLinecap="round"
          opacity={0.34}
        />
      )}
    </g>
  )
}
