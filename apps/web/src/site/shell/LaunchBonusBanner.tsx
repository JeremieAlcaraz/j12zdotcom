import { useEffect, useState } from 'react'
import { motion } from 'motion/react'

const STORAGE_KEY = 'j12z-launch-bonus-banner-dismissed'
const message = "Pour fêter le lancement tout en douceur, 2 tickets roses sont distribués chaque mois jusqu’à la fin de l’année 💜"
const marqueeItems = [0, 1, 2]

export default function LaunchBonusBanner() {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    setIsVisible(localStorage.getItem(STORAGE_KEY) !== 'true')
  }, [])

  const dismiss = () => {
    localStorage.setItem(STORAGE_KEY, 'true')
    document.documentElement.classList.add('launch-bonus-banner-dismissed')
    setIsVisible(false)
  }

  if (!isVisible) return null

  return (
    <aside
      id="launch-bonus-banner-container"
      aria-label="Bonus de lancement tickets roses"
      className="relative z-40 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center border-y border-base-content/35 bg-base-100/95 text-base-content shadow-[0_1px_0_color-mix(in_oklch,var(--color-base-content)_12%,transparent)] backdrop-blur"
    >
      <div className="overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_2rem,black_calc(100%-2rem),transparent)]">
        <motion.div
          id="launch-bonus-banner-marquee"
          initial={{ x: '0%' }}
          animate={{ x: '-50%' }}
          transition={{
            duration: 36,
            ease: 'linear',
            repeat: Infinity,
          }}
          className="flex w-max items-center whitespace-nowrap"
        >
          {[0, 1].map((group) => (
            <div key={group} className="flex shrink-0 items-center gap-16 pr-16 md:gap-24 md:pr-24">
              {marqueeItems.map((item) => (
                <span
                  key={`${group}-${item}`}
                  className="text-xs font-semibold tracking-wide md:text-sm"
                >
                  <span aria-hidden="true">🎟️</span> {message}
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      <button
        type="button"
        aria-label="Masquer le bonus de lancement"
        className="mr-3 grid size-7 place-items-center rounded-full border border-base-content/35 bg-base-100/80 text-base leading-none font-bold text-base-content shadow-sm transition hover:bg-base-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-base-content"
        onClick={dismiss}
      >
        ×
      </button>
    </aside>
  )
}
