import type { MascotPosture } from '../types/event'

import pointingSvg from '../assets/mascots/godzilla-todoux-pointing.svg'
import wavingSvg from '../assets/mascots/godzilla-todoux-waving.svg'
import neutralSvg from '../assets/mascots/godzilla-todoux-neutral.svg'

const SVG_BY_POSTURE: Record<MascotPosture, string> = {
  pointing: pointingSvg,
  waving: wavingSvg,
  neutral: neutralSvg,
}

type MascotProps = {
  posture?: MascotPosture
  height?: number
}

export function Mascot({ posture = 'neutral', height = 420 }: MascotProps) {
  const src = SVG_BY_POSTURE[posture]

  return (
    <img
      src={src}
      alt={`Todoux mascot — ${posture}`}
      style={{ height, width: 'auto' }}
      draggable={false}
    />
  )
}
