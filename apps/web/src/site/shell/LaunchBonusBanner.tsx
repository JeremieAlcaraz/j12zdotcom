import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'

const STORAGE_KEY = 'j12z-launch-bonus-banner-dismissed'
const message = 'Jusqu’au 31 décembre, tu reçois 2 Tickets Roses chaque mois.'
const marqueeItems = [0, 1, 2, 3, 4, 5]

interface LaunchBonusBannerProps {
  /** Fin du bonus (ISO) : le bandeau disparaît tout seul après cette date. */
  endsAt: string
}

export default function LaunchBonusBanner({ endsAt }: LaunchBonusBannerProps) {
  const [isVisible, setIsVisible] = useState(true)

  const reduceMotion = useReducedMotion()

  useEffect(() => {
    setIsVisible(localStorage.getItem(STORAGE_KEY) !== 'true' && Date.now() <= Date.parse(endsAt))
  }, [endsAt])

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
      className="relative z-40 grid w-full grid-cols-[minmax(0,1fr)_auto] items-center border-y-2 border-[var(--page-banner-line)] bg-[var(--page-banner)] text-[var(--page-on-banner)]"
    >
      <div className="overflow-hidden py-2 [mask-image:linear-gradient(90deg,transparent,black_2rem,black_calc(100%-2rem),transparent)]">
        <motion.div
          id="launch-bonus-banner-marquee"
          initial={{ x: '0%' }}
          animate={{ x: reduceMotion ? '0%' : '-50%' }}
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
                  className="inline-flex items-center gap-2 text-[14px] font-semibold md:text-[16px]"
                >
                  <span aria-hidden="true">🎟️</span>
                  <span>{message}</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </div>

      <button
        type="button"
        aria-label="Masquer le bonus de lancement"
        className="mr-3 grid size-7 place-items-center rounded-full border-2 border-current text-base leading-none font-bold transition hover:bg-[var(--page-on-banner)] hover:text-[var(--page-banner)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
        onClick={dismiss}
      >
        ×
      </button>
    </aside>
  )
}
