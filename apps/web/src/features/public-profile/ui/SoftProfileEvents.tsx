import type { PublicProfileEventDto } from "@jeremie/domain"
import { eventDay, eventNote } from "./publicProfileDisplay"

function EventDate({ startAt, date }: PublicProfileEventDto) {
  if (!startAt) return date ? <p className="public-event__date">{date}</p> : null
  const { weekday, day, month } = eventDay(startAt)
  return (
    <time className="public-event__date" dateTime={startAt}>
      {weekday}
      <b>{day}</b>
      {month}
    </time>
  )
}

export default function SoftProfileEvents({ events }: { events: PublicProfileEventDto[] }) {
  if (events.length === 0) return null

  return (
    <section className="soft-wrap soft-section" aria-labelledby="ateliers-titre">
      <h2 id="ateliers-titre">Ses ateliers</h2>
      <ul className="public-events">
        {events.map(event => {
          const isUpcoming = event.status === "upcoming"
          return (
            <li key={event.slug} className="public-event" data-tone={isUpcoming ? "sun" : "pale"}>
              <EventDate {...event} />
              <div>
                <h3>{event.title}</h3>
                <p>{eventNote(event)}</p>
              </div>
              <a
                className={isUpcoming ? "soft-button" : "soft-button soft-button--outline"}
                href={event.url}
                aria-label={`${isUpcoming ? "Y aller aussi" : "Voir l’atelier"} : ${event.title}`}
              >
                {isUpcoming ? "Y aller aussi" : "Voir l’atelier"}
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
