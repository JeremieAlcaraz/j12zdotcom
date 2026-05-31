import { CalendarDays, MonitorPlay, Sparkles } from "lucide-react"
import { motion } from "motion/react"
import type { PublicProfileEventDto } from "@jeremie/domain"
import SoftProfileEmptyState from "./SoftProfileEmptyState"

export const FALLBACK_EVENTS: PublicProfileEventDto[] = [
  { slug: "focus", title: "Atelier Focus Calme", date: "Mars 2026", format: "En ligne", topic: "Rituels de concentration", status: "upcoming", url: "/events/atelier-focus-calme" },
  { slug: "slow-work", title: "Slow Work Summit", date: "Avril 2026", format: "Live webinar", topic: "Productivité durable", status: "upcoming", url: "/events/slow-work-summit" },
  { slug: "journaling", title: "Journaling for Makers", date: "Mai 2026", format: "Masterclass", topic: "Clarté mentale", status: "upcoming", url: "/events/journaling-for-makers" },
  { slug: "balance", title: "Digital Balance Lab", date: "Juin 2026", format: "Workshop", topic: "Hygiène numérique", status: "upcoming", url: "/events/digital-balance-lab" },
]

function SoftEventCard({ event, index }: { event: PublicProfileEventDto; index: number }) {
  return (
    <motion.a
      href={event.url}
      whileHover={{ scale: 1.01 }}
      className="soft-profile-event-card"
    >
      <div className="soft-profile-event-card__bar" aria-hidden="true" />
      <div className="soft-profile-event-card__main">
        <div className="soft-profile-event-card__index" aria-hidden="true">{String(index + 1).padStart(2, "0")}</div>
        <div>
          <h3>{event.title}</h3>
          <div className="soft-profile-event-card__meta">
            {event.date && <span><CalendarDays aria-hidden="true" />{event.date}</span>}
            {event.date && (event.format || event.location) && <i aria-hidden="true" />}
            {(event.format || event.location) && <span><MonitorPlay aria-hidden="true" />{event.format || event.location}</span>}
          </div>
        </div>
      </div>
      <div className="soft-profile-event-card__topic">
        <span>{event.status === "past" ? "Replay" : "Sujet"}</span>
        <strong>{event.topic || (event.status === "past" ? "Déjà suivi" : "À venir")}</strong>
      </div>
    </motion.a>
  )
}

export default function SoftProfileEvents({ events }: { events: PublicProfileEventDto[] }) {
  return (
    <section className="soft-profile-events" aria-labelledby="soft-profile-events-title">
      <div className="soft-profile-section-heading">
        <div className="soft-profile-section-heading__title">
          <Sparkles aria-hidden="true" />
          <h2 id="soft-profile-events-title">Événements suivis</h2>
        </div>
        <span>Agenda 2026</span>
      </div>

      <div className="soft-profile-event-list">
        {events.length > 0 ? events.map((event, index) => (
          <SoftEventCard event={event} index={index} key={event.slug} />
        )) : (
          <SoftProfileEmptyState
            title="Aucun événement public pour le moment"
            description="Les événements auxquels ce membre choisit de participer publiquement apparaîtront ici."
          />
        )}
      </div>
    </section>
  )
}
