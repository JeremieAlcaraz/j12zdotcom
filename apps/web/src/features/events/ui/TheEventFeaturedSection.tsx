import { useEffect } from 'react'
import { motion, MotionConfig } from 'motion/react'
import { CircleDollarSign } from 'lucide-react'
import type { EventCard as EventCardType } from '../model/types'
import { dispatchCatMessage } from '@features/shop/lib/catBus'
import { formatEventDate } from '../lib/formatDate'
import EventLevelBadge from './EventLevelBadge'

interface TheEventFeaturedSectionProps {
  event: EventCardType
}

/** Le prochain atelier : carte jaune, cœurs qui apparaissent et image qui flotte. */
export default function TheEventFeaturedSection({ event }: TheEventFeaturedSectionProps) {
  const imageSrc = event.image?.trim() || '/og-image.jpg'
  const href = `/events/${event.id}`

  useEffect(() => {
    const timer = window.setTimeout(() => {
      dispatchCatMessage("L'événement du moment est là ! 🌟", 4000)
    }, 4500)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <div className="events-next events-next--dated" data-tone="sun">
        {/* ── Petits cœurs décoratifs entre le texte et l'image ─────────── */}
        {[
          { size: 22, top: '18%', left: '56.5%', rotate: -15, opacity: 0.55, delay: 0.5  },
          { size: 14, top: '38%', left: '57.8%', rotate: 12,  opacity: 0.35, delay: 0.65 },
          { size: 18, top: '58%', left: '56.2%', rotate: -8,  opacity: 0.45, delay: 0.75 },
          { size: 10, top: '72%', left: '57.5%', rotate: 20,  opacity: 0.3,  delay: 0.85 },
          { size: 16, top: '48%', left: '58.6%', rotate: -22, opacity: 0.4,  delay: 0.7  },
        ].map((h, i) => (
          <motion.svg
            key={i}
            initial={{ opacity: 0, scale: 0.3, rotate: h.rotate - 10 }}
            animate={{ opacity: h.opacity, scale: 1, rotate: h.rotate }}
            transition={{ delay: h.delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            width={h.size}
            height={h.size}
            viewBox="0 0 24 24"
            fill="var(--page-rose)"
            className="absolute hidden lg:block pointer-events-none select-none z-10"
            style={{ top: h.top, left: h.left }}
          >
            <path d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z" />
          </motion.svg>
        ))}

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <h3>{event.title.replace(' :', '\u00A0:')}</h3>
          <p className="events-next__date">
            <time dateTime={event.eventDate}>{formatEventDate(event.eventDate)}</time>
            {event.location && <>, {event.location.toLowerCase()}</>}
          </p>
          {event.excerpt && <p>{event.excerpt}</p>}
          {(event.level || event.prerequisites?.paidToolsRequired) && (
            <div className="events-next__badges">
              {event.level ? <EventLevelBadge level={event.level} /> : null}
              {event.prerequisites?.paidToolsRequired ? (
                <span className="events-next__paid">
                  <CircleDollarSign aria-hidden="true" className="h-3.5 w-3.5" />
                  Outil payant requis
                </span>
              ) : null}
            </div>
          )}
          <motion.a
            href={href}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="soft-button"
            onMouseEnter={() => dispatchCatMessage("Oh là là, ça a l'air incroyable ! 🤩", 3000)}
          >
            Réserver avec un ticket
          </motion.a>
        </motion.div>

        <a href={href} tabIndex={-1} aria-hidden="true">
          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 12, rotate: 0 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotate: 2 }}
            transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ rotate: 0, scale: 1.015, y: -2 }}
            onMouseEnter={() => dispatchCatMessage(`Waouh… ${event.title} 😻 ça a l'air trop bien !`, 3500)}
            className="events-next__picture"
          >
            <motion.img
              src={imageSrc}
              alt=""
              referrerPolicy="no-referrer"
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
        </a>
      </div>
    </MotionConfig>
  )
}
