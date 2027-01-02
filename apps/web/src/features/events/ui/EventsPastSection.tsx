import { useState } from 'react'
import { motion, MotionConfig } from 'motion/react'
import type { EventCard } from '../model/types'
import { formatEventLongDate } from '../lib/formatDate'
import { useNow } from '../lib/useNow'

const FILTERS = [
  { label: 'Tous', themes: null },
  { label: 'Notion', themes: ['notion'] },
  { label: 'IA et automatisation', themes: ['ai', 'automatisation'] },
]

const VISIBLE_COUNT = 6
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

interface EventsPastSectionProps {
  /** Du plus récent au plus ancien. */
  pastEvents: EventCard[]
  /** Date du build, en millisecondes. */
  builtAt: number
}

export default function EventsPastSection({ pastEvents, builtAt }: EventsPastSectionProps) {
  const now = useNow(builtAt)
  const [filter, setFilter] = useState(FILTERS[0])
  const [showAll, setShowAll] = useState(false)

  const filtered = pastEvents.filter(event => !filter.themes || filter.themes.some(theme => event.themes?.includes(theme)))
  const visible = showAll ? filtered : filtered.slice(0, VISIBLE_COUNT)

  return (
    <MotionConfig reducedMotion="user">
      <section className="soft-wrap soft-section">
        <div className="soft-head">
          <h2>Les ateliers passés</h2>
          <div className="soft-chips" role="group" aria-label="Filtrer les ateliers">
            {FILTERS.map(item => (
              <button
                key={item.label}
                type="button"
                aria-pressed={item === filter}
                onClick={() => {
                  setFilter(item)
                  setShowAll(false)
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <ul className="events-list">
          {visible.map((event, index) => (
            <motion.li
              key={event.id}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (index % VISIBLE_COUNT) * 0.05 }}
            >
              <time dateTime={event.eventDate}>{formatEventLongDate(event.eventDate)}</time>
              <a className="events-list__title" href={`/events/${event.id}`}>{event.title}</a>
              <ReplayStatus event={event} now={now} />
            </motion.li>
          ))}
        </ul>

        {visible.length < filtered.length && (
          <div className="soft-actions">
            <button type="button" className="soft-button soft-button--outline" onClick={() => setShowAll(true)}>
              Voir les {filtered.length} ateliers
            </button>
          </div>
        )}
      </section>
    </MotionConfig>
  )
}

/** Simple mention : toute la ligne mène à la fiche, où se trouve le bouton du replay. */
function ReplayStatus({ event, now }: { event: EventCard; now: number }) {
  if (event.replayUrl) return <span className="events-list__status">Replay disponible</span>

  const endedAt = new Date(event.eventEndDate ?? event.eventDate).getTime()
  return now - endedAt < SEVEN_DAYS_MS ? <span className="events-list__status">Replay bientôt disponible</span> : null
}
