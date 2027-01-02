import type { ReactNode } from 'react'
import { EVENT_DRAWINGS } from '../model/event-drawings'
import type { EventDetail } from '../model/types'
import { getEventTicketDate, getParisDay } from '../lib/formatDate'
import EventLevelBadge from './EventLevelBadge'

interface EventTicketProps {
  event: EventDetail
  now: number
  isPast: boolean
  isMasterclass: boolean
  /** Bouton d'inscription, replay et liens, dans le talon. */
  children: ReactNode
}

/** Le haut de la fiche : un billet, avec la date et l'inscription dans le talon. */
export default function EventTicket({ event, now, isPast, isMasterclass, children }: EventTicketProps) {
  const drawing = EVENT_DRAWINGS[event.id]
  const date = getEventTicketDate(event.eventDate, event.eventEndDate)
  const isOnline = !event.location || event.location.trim().toLowerCase() === 'en ligne'
  const showYear = date && Number(date.year) !== getParisDay(now)?.year && isPast

  return (
    <div className="event-ticket">
      <div className="event-ticket__main" data-tone={drawing?.tone ?? 'lilac'}>
        <div className="event-enter-text">
          <ul className="event-ticket__chips">
            <li>{isMasterclass ? 'Masterclass' : isPast ? 'Atelier' : 'Atelier gratuit'}</li>
            {isPast && event.replayUrl ? <li>Replay</li> : null}
            {event.level ? <li><EventLevelBadge level={event.level} /></li> : null}
          </ul>
          <h1>{event.title.replace(/ ([?!:])/g, '\u00A0$1')}</h1>
          {event.excerpt && !event.excerpt.endsWith('...') ? <p className="soft-lead">{event.excerpt}</p> : null}
        </div>
        <img
          className="event-enter-image"
          data-cover={drawing ? undefined : ''}
          src={drawing?.src ?? event.image.replace('.svg', '.4x3.svg')}
          alt=""
          referrerPolicy="no-referrer"
        />
      </div>

      <div className="event-ticket__stub" data-tone="sun">
        {date ? (
          <time dateTime={event.eventDate}>
            {date.weekday}
            <b>{date.day}</b>
            <em>{date.month}{showYear ? ` ${date.year}` : ''}</em>
          </time>
        ) : <p>{event.eventDate}</p>}
        <dl>
          {date ? <div><dt>Heure</dt><dd>{date.hours}</dd></div> : null}
          <div><dt>Où</dt><dd>{isOnline ? 'En visio' : event.location}</dd></div>
          <div><dt>Avec</dt><dd>{event.host.name.split(' ')[0]}</dd></div>
          {!isPast && !isMasterclass ? <div><dt>Prix</dt><dd>1 Ticket Rose</dd></div> : null}
        </dl>
        <div className="event-ticket__actions">{children}</div>
      </div>
    </div>
  )
}
