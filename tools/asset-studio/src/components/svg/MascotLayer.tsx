import type { MascotPosture } from '../../types/event'

import pointingSvg from '../../assets/mascots/godzilla-todoux-pointing.svg?raw'
import wavingSvg from '../../assets/mascots/godzilla-todoux-waving.svg?raw'
import neutralSvg from '../../assets/mascots/godzilla-todoux-neutral.svg?raw'

const POSTURE_MAP: Record<MascotPosture, string> = {
  pointing: pointingSvg,
  waving: wavingSvg,
  neutral: neutralSvg,
}

const POSTURE_NATIVE_FACING: Record<MascotPosture, 'left' | 'right'> = {
  pointing: 'right',
  waving: 'right',
  neutral: 'left',
}

interface MascotLayerProps {
  posture?: MascotPosture
  // Position bottom-left par défaut
  x?: number
  y?: number
  width?: number
  height?: number
  facing?: 'left' | 'right'
}

function toDataUri(svgContent: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgContent)}`
}

export function MascotLayer({
  posture = 'pointing',
  x = -30,
  y = 200,
  width = 420,
  height = 420,
  facing = 'right',
}: MascotLayerProps) {
  const href = toDataUri(POSTURE_MAP[posture])
  const centerX = x + width / 2
  const centerY = y + height / 2

  // Les illustrations source n'ont pas toutes la même orientation native.
  // On ne les retourne que lorsque leur direction diffère de la zone de titre.
  const transform = POSTURE_NATIVE_FACING[posture] !== facing
    ? `scale(-1, 1) translate(${-2 * x - width}, 0)`
    : undefined

  return (
    <g id="mascot">
      <animateTransform
        attributeName="transform"
        type="translate"
        values="0 0; 0 -8; 0 0"
        dur="6.4s"
        repeatCount="indefinite"
      />
      <defs>
        <radialGradient id="mascot-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo de fond pour détacher la mascotte */}
      <circle
        cx={centerX}
        cy={centerY + 40}
        r={width * 0.5}
        fill="url(#mascot-halo)"
      >
        <animate
          attributeName="opacity"
          values="0.45;0.7;0.45"
          dur="6.4s"
          repeatCount="indefinite"
        />
      </circle>
      <image
        href={href}
        x={x}
        y={y}
        width={width}
        height={height}
        preserveAspectRatio="xMidYMid meet"
        transform={transform}
        data-mascot-facing={facing}
      />
    </g>
  )
}
