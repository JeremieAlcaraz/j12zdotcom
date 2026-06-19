import { Heart } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useState } from 'react'

interface Particle {
  id: number
  x: number
  travel: number
  delay: number
  size: number
  rotate: number
}

export default function FloatingParticles({ trigger }: { trigger: number }) {
  const reduceMotion = useReducedMotion()
  const [particles, setParticles] = useState<Particle[]>([])

  useEffect(() => {
    if (trigger <= 0 || reduceMotion || typeof window === 'undefined') return undefined

    const viewportWidth = window.innerWidth
    const viewportHeight = window.innerHeight
    const nextParticles = Array.from({ length: 14 }, (_, index) => ({
      id: trigger + index,
      x: (Math.random() - 0.5) * viewportWidth * 0.72,
      travel: -viewportHeight * (0.45 + Math.random() * 0.35),
      delay: Math.random() * 0.24,
      size: 12 + Math.random() * 18,
      rotate: Math.random() * 320 - 160,
    }))

    setParticles(nextParticles)

    const timer = window.setTimeout(() => {
      setParticles([])
    }, 3600)

    return () => window.clearTimeout(timer)
  }, [reduceMotion, trigger])

  if (reduceMotion) return null

  return (
    <div className="pointer-events-none fixed inset-0 z-[60] flex items-end justify-center overflow-hidden">
      <AnimatePresence>
        {particles.map(particle => (
          <motion.div
            key={particle.id}
            initial={{ opacity: 0, y: 40, scale: 0, x: particle.x }}
            animate={{
              opacity: [0, 1, 0.7, 0],
              y: particle.travel,
              scale: [0, 1, 1, 0.45],
              rotate: particle.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2.6, delay: particle.delay, ease: 'easeOut' }}
            className="absolute drop-shadow-sm"
            style={{ color: 'var(--ds-primary)' }}
            aria-hidden="true"
          >
            <Heart
              width={particle.size}
              height={particle.size}
              className="fill-current opacity-70"
            />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
