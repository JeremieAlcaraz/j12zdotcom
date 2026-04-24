interface BackgroundLayerProps {
  width?: number
  height?: number
}

export function BackgroundLayer({ width = 1200, height = 630 }: BackgroundLayerProps) {
  const scaleY = height / 630

  return (
    <g id="bg">
      <defs>
        {/* Gradient principal rose → blanc → bleu */}
        <linearGradient id="bg-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f9c6d0" />
          <stop offset="45%" stopColor="#fdf4f8" />
          <stop offset="100%" stopColor="#c9dff7" />
        </linearGradient>

        {/* Glow radial pour bokeh */}
        <radialGradient id="bokeh-1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="bokeh-2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Fond principal */}
      <rect width={width} height={height} fill="url(#bg-gradient)" />

      {/* Bokeh circles — ambiance lumineuse */}
      <ellipse cx="120" cy={500 * scaleY} rx="90" ry="90" fill="url(#bokeh-1)" />
      <ellipse cx="600" cy={80 * scaleY} rx="60" ry="60" fill="url(#bokeh-2)" />
      <ellipse cx="1100" cy={420 * scaleY} rx="110" ry="110" fill="url(#bokeh-1)" />
      <ellipse cx="300" cy={150 * scaleY} rx="40" ry="40" fill="url(#bokeh-2)" />
      <ellipse cx="900" cy={560 * scaleY} rx="70" ry="70" fill="url(#bokeh-2)" />

      {/* Sparkles — étoiles 4 branches */}
      <Sparkle x={80} y={80 * scaleY} size={14} opacity={0.5} />
      <Sparkle x={220} y={320 * scaleY} size={10} opacity={0.35} />
      <Sparkle x={450} y={55 * scaleY} size={18} opacity={0.45} />
      <Sparkle x={750} y={580 * scaleY} size={12} opacity={0.4} />
      <Sparkle x={1050} y={100 * scaleY} size={16} opacity={0.5} />
      <Sparkle x={1140} y={310 * scaleY} size={10} opacity={0.3} />
      <Sparkle x={640} y={600 * scaleY} size={14} opacity={0.35} />
      <Sparkle x={960} y={250 * scaleY} size={8} opacity={0.3} />
    </g>
  )
}

function Sparkle({
  x,
  y,
  size,
  opacity,
}: {
  x: number
  y: number
  size: number
  opacity: number
}) {
  const s = size
  const h = s / 2
  return (
    <g transform={`translate(${x}, ${y})`} opacity={opacity}>
      <animate
        attributeName="opacity"
        values={`${Math.max(0.15, opacity * 0.45)};${Math.min(1, opacity * 1.35)};${Math.max(0.15, opacity * 0.45)}`}
        dur="3.8s"
        begin={`${((x + y) % 7) * 0.35}s`}
        repeatCount="indefinite"
      />
      {/* Branche horizontale */}
      <ellipse cx="0" cy="0" rx={s} ry={h * 0.25} fill="#ffffff" />
      {/* Branche verticale */}
      <ellipse cx="0" cy="0" rx={h * 0.25} ry={s} fill="#ffffff" />
      {/* Branche diagonale 45° */}
      <ellipse
        cx="0"
        cy="0"
        rx={s * 0.6}
        ry={h * 0.18}
        fill="#ffffff"
        transform="rotate(45)"
      />
      <ellipse
        cx="0"
        cy="0"
        rx={s * 0.6}
        ry={h * 0.18}
        fill="#ffffff"
        transform="rotate(-45)"
      />
    </g>
  )
}
