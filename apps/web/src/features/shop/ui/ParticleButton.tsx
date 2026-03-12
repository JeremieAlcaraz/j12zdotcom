import { useEffect, useRef, useState, type ReactNode } from 'react'

export type ParticleButtonProps = {
  onClick: () => void
  children: ReactNode
  className?: string
  disabled?: boolean
}

type Particle = {
  id: number
  dx: number
  dy: number
  color: string
}

export const ParticleButton = ({ onClick, children, className, disabled }: ParticleButtonProps) => {
  const [particles, setParticles] = useState<Particle[]>([])
  const [exploded, setExploded] = useState(false)
  const timeoutRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const colors = ['bg-rose-400', 'bg-indigo-400', 'bg-teal-400', 'bg-amber-400']

  const handleClick = () => {
    if (disabled) return
    const newParticles: Particle[] = Array.from({ length: 12 }).map((_, index) => ({
      id: Date.now() + index,
      dx: Math.cos((Math.PI * 2 * index) / 12) * 100 + (Math.random() * 40 - 20),
      dy: Math.sin((Math.PI * 2 * index) / 12) * 100 + (Math.random() * 40 - 20),
      color: colors[Math.floor(Math.random() * colors.length)] ?? colors[0],
    }))

    setExploded(false)
    setParticles(newParticles)
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
    }
    rafRef.current = window.requestAnimationFrame(() => setExploded(true))

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
    }

    timeoutRef.current = window.setTimeout(() => {
      setParticles([])
      timeoutRef.current = null
    }, 1000)

    onClick()
  }

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current)
      }
    }
  }, [])

  return (
    <div className="relative isolate">
      <button
        onClick={handleClick}
        disabled={disabled}
        data-hoverable="true"
        className={`${className ?? ''} relative z-10 cursor-none transition-transform duration-200 hover:scale-105 active:scale-90`}
      >
        {children}
      </button>

      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`pointer-events-none absolute top-1/2 left-1/2 -z-10 h-3 w-3 rounded-full ${particle.color}`}
          style={{
            marginTop: -6,
            marginLeft: -6,
            transform: exploded
              ? `translate(${particle.dx}px, ${particle.dy}px) scale(0)`
              : 'translate(0px, 0px) scale(1)',
            opacity: exploded ? 0 : 1,
            transition: 'transform 600ms ease-out, opacity 600ms ease-out',
          }}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}
