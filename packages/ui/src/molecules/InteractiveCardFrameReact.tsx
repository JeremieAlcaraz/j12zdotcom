import { useEffect, useMemo, useRef, useState } from 'react'

type InteractionPreset = 'none' | 'soft' | 'immersive'

type Props = {
  children: React.ReactNode
  className?: string
  interactionPreset?: InteractionPreset
  tilt?: boolean
  tiltMaxDeg?: number
  revealDelayMs?: number
  hoverLift?: boolean
  interactive?: boolean
  glow?: boolean
  glowIntensity?: 'subtle' | 'md' | 'strong'
  reveal?: boolean
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onClick?: () => void
  dataHoverable?: boolean
}

const PRESET_MAP = {
  none: { tilt: false, tiltMaxDeg: 0, hoverLift: false, glow: false },
  soft: { tilt: true, tiltMaxDeg: 4, hoverLift: true, glow: true },
  immersive: { tilt: true, tiltMaxDeg: 7, hoverLift: true, glow: true },
} as const

const GLOW_CLASS = {
  subtle: 'hover:shadow-[0_14px_28px_color-mix(in_srgb,var(--ds-primary)_12%,transparent)]',
  md: 'hover:shadow-[0_22px_42px_color-mix(in_srgb,var(--ds-primary)_20%,transparent)]',
  strong: 'hover:shadow-[0_28px_54px_color-mix(in_srgb,var(--ds-primary)_28%,transparent)]',
} as const

export function InteractiveCardFrameReact({
  children,
  className,
  interactionPreset = 'none',
  tilt,
  tiltMaxDeg,
  revealDelayMs = 0,
  hoverLift,
  interactive = true,
  glow,
  glowIntensity = 'md',
  reveal = true,
  onMouseEnter,
  onMouseLeave,
  onClick,
  dataHoverable = false,
}: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const rectRef = useRef<DOMRect | null>(null)
  const [tiltEnabled, setTiltEnabled] = useState(false)

  const preset = PRESET_MAP[interactionPreset]
  const resolvedTilt = tilt ?? preset.tilt
  const resolvedTiltMaxDeg = Math.max(0, tiltMaxDeg ?? preset.tiltMaxDeg)
  const resolvedHoverLift = hoverLift ?? preset.hoverLift
  const resolvedGlow = glow ?? preset.glow

  useEffect(() => {
    const mqFine = window.matchMedia('(pointer: fine) and (hover: hover)')
    const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setTiltEnabled(Boolean(interactive && resolvedTilt && mqFine.matches && !mqReduce.matches))
    update()
    mqFine.addEventListener('change', update)
    mqReduce.addEventListener('change', update)
    return () => {
      mqFine.removeEventListener('change', update)
      mqReduce.removeEventListener('change', update)
    }
  }, [interactive, resolvedTilt])

  // Pré-initialise le transform perspective au mount pour que la couche de
  // composition 3D soit déjà active avant le premier hover — évite le flash
  // d'un frame sans clipping (overflow:hidden + border-radius) au premier survol.
  useEffect(() => {
    if (tiltEnabled && ref.current) {
      ref.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
    }
  }, [tiltEnabled])

  const resetTilt = () => {
    if (!ref.current) return
    ref.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)'
  }

  const cacheRect = () => {
    if (!ref.current) return
    rectRef.current = ref.current.getBoundingClientRect()
  }

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!tiltEnabled || !ref.current || !rectRef.current || resolvedTiltMaxDeg <= 0) return
    const rect = rectRef.current
    const mouseX = event.clientX - rect.left
    const mouseY = event.clientY - rect.top
    const xPct = mouseX / rect.width - 0.5
    const yPct = mouseY / rect.height - 0.5
    const rotateX = -yPct * resolvedTiltMaxDeg
    const rotateY = xPct * resolvedTiltMaxDeg
    ref.current.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`
  }

  const hoverClasses = useMemo(() => {
    const classes = ['transition-[transform,box-shadow] duration-300 ease-out will-change-transform']
    if (resolvedHoverLift) classes.push('hover:-translate-y-0.5')
    if (resolvedGlow) classes.push(GLOW_CLASS[glowIntensity])
    return classes.join(' ')
  }, [resolvedGlow, resolvedHoverLift, glowIntensity])

  const wrapperClasses = [reveal ? 'shop-card-reveal' : '', 'h-full'].filter(Boolean).join(' ')
  const wrapperStyle = reveal ? { animationDelay: `${Math.max(0, revealDelayMs)}ms` } : undefined

  return (
    <div className={wrapperClasses} style={wrapperStyle}>
      <div
        ref={ref}
        data-hoverable={dataHoverable ? 'true' : undefined}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => {
          if (tiltEnabled) cacheRect()
          onMouseEnter?.()
        }}
        onMouseLeave={() => {
          rectRef.current = null
          resetTilt()
          onMouseLeave?.()
        }}
        onClick={onClick}
        className={[hoverClasses, className].filter(Boolean).join(' ')}
        style={{ transformStyle: tiltEnabled ? 'preserve-3d' : undefined }}
      >
        {children}
      </div>
    </div>
  )
}

export default InteractiveCardFrameReact
