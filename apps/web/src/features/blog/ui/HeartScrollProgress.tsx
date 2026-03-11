import React from 'react'
import { motion, useScroll, useTransform, useSpring } from 'motion/react'

const heartPath = 'M50 85 C50 85 15 65 15 35 C15 15 40 10 50 30 C60 10 85 15 85 35 C85 65 50 85 50 85 Z'

function usePrimaryColor() {
  const [color, setColor] = React.useState('#a78bfa')
  React.useEffect(() => {
    const read = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue('--color-primary').trim()
      if (v) setColor(v)
    }
    read()
    const obs = new MutationObserver(read)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
    return () => obs.disconnect()
  }, [])
  return color
}

export const HeartScrollProgress: React.FC = () => {
  const { scrollYProgress } = useScroll()
  const primary = usePrimaryColor()

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  })

  const fillY = useTransform(scrollYProgress, [0, 1], [100, 0])

  const [percent, setPercent] = React.useState(0)
  React.useEffect(() => {
    return smoothProgress.on('change', (v) => setPercent(Math.round(v * 100)))
  }, [smoothProgress])

  return (
    <div className="fixed bottom-8 left-8 z-40 hidden md:flex flex-col items-center gap-1.5 pointer-events-none">
      <div className="relative w-14 h-14">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-lg">
          <defs>
            <clipPath id="hsp-clip">
              <path d={heartPath} />
            </clipPath>
          </defs>

          {/* fond vide — adaptatif au thème */}
          <path
            d={heartPath}
            style={{ fill: 'var(--blog-card-bg, white)', stroke: primary, strokeWidth: 2, opacity: 0.4 }}
          />

          {/* liquid */}
          <g clipPath="url(#hsp-clip)">
            <motion.g style={{ y: fillY }}>
              <motion.path
                d="M-100 0 Q-75 -12 -50 0 T0 0 T50 0 T100 0 T150 0 T200 0 V150 H-100 Z"
                style={{ fill: primary, opacity: 0.45 }}
                animate={{ x: [-100, 0] }}
                transition={{ repeat: Infinity, duration: 2.5, ease: 'linear' }}
              />
              <motion.path
                d="M-100 0 Q-75 12 -50 0 T0 0 T50 0 T100 0 T150 0 T200 0 V150 H-100 Z"
                style={{ fill: primary }}
                animate={{ x: [0, -100] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'linear' }}
              />
            </motion.g>
          </g>

          {/* contour */}
          <path
            d={heartPath}
            style={{ fill: 'none', stroke: primary, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }}
          />
        </svg>

        <div className="absolute inset-0 flex items-center justify-center pt-2">
          <span
            className="text-[11px] font-bold font-mono leading-none"
            style={{
              color: percent > 45 ? 'white' : primary,
              textShadow: percent > 45 ? '0 1px 2px rgba(0,0,0,0.25)' : 'none',
            }}
          >
            {percent}%
          </span>
        </div>
      </div>
    </div>
  )
}

export default HeartScrollProgress
