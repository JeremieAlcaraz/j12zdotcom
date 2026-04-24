interface TextLayerProps {
  title: string
  eventType?: string
  // Zone texte : droite du cover, après la mascotte
  x?: number
  y?: number
  maxWidth?: number
  titleFontSize?: number
  typeFontSize?: number
}

// Découpe un texte en lignes selon maxChars
function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(' ')
  const lines: string[] = []
  let current = ''

  for (const word of words) {
    if ((current + ' ' + word).trim().length <= maxChars) {
      current = (current + ' ' + word).trim()
    } else {
      if (current) lines.push(current)
      current = word
    }
  }
  if (current) lines.push(current)
  return lines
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
  typeFontSize = 22,
}: TextLayerProps) {
  const lineHeight = titleFontSize * 1.15
  const charsPerLine = Math.floor(maxWidth / (titleFontSize * 0.55))
  const titleLines = wrapText(title, charsPerLine)
  const lastLine = titleLines[titleLines.length - 1] ?? ''
  const waveWidth = Math.min(maxWidth - 20, Math.max(160, lastLine.length * titleFontSize * 0.52))
  const waveX = x + 2
  const waveY = y + (titleLines.length - 1) * lineHeight + titleFontSize + 10
  const waveCount = Math.max(4, Math.round(waveWidth / 70))

  return (
    <g id="text">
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
      {titleLines.map((line, i) => (
        <text
          key={i}
          x={x}
          y={y + i * lineHeight}
          fill="#3b1f6e"
          fontSize={titleFontSize}
          fontFamily="system-ui, sans-serif"
          fontWeight="800"
          dominantBaseline="hanging"
        >
          {line}
        </text>
      ))}

      {titleLines.length > 0 && (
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
