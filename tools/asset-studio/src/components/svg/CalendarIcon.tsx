interface CalendarIconProps {
  day: number | string
  month: string // 3-letter uppercase, ex: "MAR"
  x?: number
  y?: number
  size?: number // facteur d'échelle (1 = 120×130px)
}

export function CalendarIcon({
  day,
  month,
  x = 0,
  y = 0,
  size = 1,
}: CalendarIconProps) {
  const w = 120 * size
  const h = 130 * size
  const r = 12 * size
  const headerH = 36 * size

  return (
    <g id="calendar" transform={`translate(${x}, ${y})`} style={{ transformBox: 'fill-box', transformOrigin: 'center center' }}>
      <animateTransform
        attributeName="transform"
        type="translate"
        values={`${x} ${y}; ${x} ${y - 5}; ${x} ${y}`}
        dur="5.8s"
        repeatCount="indefinite"
      />
      {/* Ombre douce */}
      <rect
        x={4 * size}
        y={6 * size}
        width={w}
        height={h}
        rx={r}
        ry={r}
        fill="#c084be"
        opacity="0.2"
      />

      {/* Corps blanc */}
      <rect width={w} height={h} rx={r} ry={r} fill="#ffffff" />

      {/* Header rose/corail */}
      <rect width={w} height={headerH} rx={r} ry={r} fill="#f472b6" />
      <rect y={headerH / 2} width={w} height={headerH / 2} fill="#f472b6" />

      {/* Anneaux */}
      <rect
        x={w * 0.28}
        y={-4 * size}
        width={6 * size}
        height={16 * size}
        rx={3 * size}
        fill="#db2777"
      />
      <rect
        x={w * 0.62}
        y={-4 * size}
        width={6 * size}
        height={16 * size}
        rx={3 * size}
        fill="#db2777"
      />

      {/* Mois */}
      <text
        x={w / 2}
        y={headerH * 0.68}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#ffffff"
        fontSize={13 * size}
        fontFamily="system-ui, sans-serif"
        fontWeight="700"
        letterSpacing={1.5 * size}
      >
        {month}
      </text>

      {/* Jour */}
      <text
        x={w / 2}
        y={headerH + (h - headerH) * 0.52}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#3b1f6e"
        fontSize={48 * size}
        fontFamily="system-ui, sans-serif"
        fontWeight="800"
      >
        {day}
      </text>
    </g>
  )
}
