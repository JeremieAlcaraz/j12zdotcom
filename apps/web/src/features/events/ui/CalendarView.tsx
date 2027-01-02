import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { motion, MotionConfig } from 'motion/react'
import { buildFeedSubscriptionLinks } from '../lib/calendar'
import { getEventLevelCopy } from '../lib/eventLevels'
import { formatEventMediumDate, formatToday, getEventTicketDate } from '../lib/formatDate'
import { useNow } from '../lib/useNow'
import {
  buildWorkshopPath,
  type LargeStep,
  type MonthStep,
  type PathMonth,
  type PathWorkshop,
  type WorkshopPath,
} from '../lib/workshopPath'

interface CalendarViewProps {
  workshops: PathWorkshop[]
  /** Adresse complète du flux iCal. */
  feedUrl: string
  /** Date du build, en millisecondes. */
  builtAt: number
}

/** Le chemin passe d'un côté à l'autre, en pourcentage de la largeur (voir --path-left et --path-right). */
const LEFT = 36.46
const RIGHT = 63.54
const CENTER = 50

const sideOf = (index: number) => (index % 2 === 0 ? 'left' : 'right')
const xOf = (index: number) => (index % 2 === 0 ? LEFT : RIGHT)

export default function CalendarView({ workshops, feedUrl, builtAt }: CalendarViewProps) {
  const now = useNow(builtAt)
  const path = buildWorkshopPath(workshops, now)
  const { upcomingCount, largeSteps, monthSteps, lastMonth } = path
  const stepCount = largeSteps.length + monthSteps.length

  return (
    <MotionConfig reducedMotion="user">
      <div className="soft workshop-path">
        <PathHero path={path} />

        <div className="soft-wrap">
          {upcomingCount > 0 && (
            <div className="path-today">
              <PathLine d={`M${LEFT} 92V100`} />
              <div>
                <img src="/covers/pages/chat-avance.svg" alt="" width="180" height="162" />
                <p>Aujourd’hui, {formatToday(now)}</p>
              </div>
            </div>
          )}

          <div className="path-large-steps">
            {largeSteps.map((step, index) => (
              <LargeStepView key={step.workshop.id} step={step} index={index} stepCount={stepCount} isLast={index === largeSteps.length - 1} />
            ))}
          </div>

          {monthSteps.map((step, monthIndex) => {
            const index = largeSteps.length + monthIndex
            return (
              <div key={step.month.anchor}>
                <PathBend from={xOf(index - 1)} to={xOf(index)} />
                <MonthStepView step={step} index={index} />
              </div>
            )
          })}
          {monthSteps.length > 0 && <PathBend from={xOf(stepCount - 1)} to={CENTER} />}

          <div className={`path-end ${upcomingCount > 0 ? '' : 'path-end--alone'}`}>
            {upcomingCount > 0 && <PathLine d={`M${CENTER} 0V100`} className={monthSteps.length > 0 ? 'path-line--short' : ''} />}
            <img src="/covers/pages/chat-dort.svg" alt="" width="310" height="120" />
            <div>
              <h2>La suite se prépare</h2>
              <p>De nouvelles étapes arrivent {lastMonth ? `après ${monthInSentence(lastMonth)}` : 'bientôt'}.</p>
            </div>
          </div>
        </div>

        <Subscription feedUrl={feedUrl} />
        <PastPath workshops={path.recentPast} count={path.pastCount} />
      </div>
    </MotionConfig>
  )
}

const monthLabel = ({ name, year }: PathMonth) => (year ? `${name} ${year}` : name)
const monthInSentence = (month: PathMonth) => monthLabel(month).toLowerCase()

function leadText(count: number): string {
  if (count === 0) return 'Petit pas par petit pas : les prochaines dates se préparent.'
  if (count === 1) return 'Petit pas par petit pas : voici la prochaine date, en direct et en ligne.'
  if (count <= 3) return 'Petit pas par petit pas : voici les prochaines dates, en direct et en ligne.'
  return `Petit pas par petit pas : voici les ${count} prochains ateliers, en direct et en ligne.`
}

function PathHero({ path }: { path: WorkshopPath }) {
  return (
    <div className="soft-hero path-hero">
      <div className="soft-wrap">
        <div>
          <a className="soft-link" href="/events">Tous les événements</a>
          <h1>Un atelier après l’autre</h1>
          <p className="soft-lead">{leadText(path.upcomingCount)}</p>
          {path.jumps.length > 0 && (
            <nav className="path-jumps" aria-label="Aller à un mois">
              {path.jumps.map(({ month, count }) => (
                <a key={month.anchor} href={`#${month.anchor}`} aria-label={`${monthLabel(month)}, ${countLabel(count)}`}>
                  {monthLabel(month)} <span>{count}</span>
                </a>
              ))}
            </nav>
          )}
        </div>
        <img src="/covers/pages/evenements-visio.svg" alt="" width="600" height="440" />
      </div>
    </div>
  )
}

const countLabel = (count: number) => `${count} atelier${count > 1 ? 's' : ''}`
const otherCountLabel = (count: number) => (count > 1 ? `${count} autres ateliers` : '1 autre atelier')

/** Les pointillés ne portent aucune information. Les traits suivent la hauteur de leur étape. */
function PathLine({ d, className = '' }: { d: string; className?: string }) {
  return (
    <svg className={`path-line ${className}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d={d} />
    </svg>
  )
}

function PathBend({ from, to }: { from: number; to: number }) {
  return <PathLine className="path-line--bend" d={`M${from} 0C${from} 62 ${to} 38 ${to} 100`} />
}

/** Les grandes étapes ont toutes la même hauteur : 150 % tombe au centre de la suivante. */
function largeStepLine(index: number, isLast: boolean, stepCount: number): string {
  const x = xOf(index)
  const start = index === 0 ? `M${x} 0V50` : `M${x} 50`
  if (!isLast) return `${start}C${x} 130 ${xOf(index + 1)} 70 ${xOf(index + 1)} 150`
  return index === stepCount - 1 ? `${start}C${x} 90 ${CENTER} 80 ${CENTER} 100` : `${start}V100`
}

function Reveal({ side, className, children }: { side: 'left' | 'right'; className: string; children: ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x: side === 'left' ? 50 : -50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
    >
      {children}
    </motion.div>
  )
}

function Picture({ workshop }: { workshop: PathWorkshop }) {
  return (
    <span className="path-picture" data-tone={workshop.tone} data-drawing={workshop.tone ? '' : undefined}>
      <img src={workshop.image} alt="" loading="lazy" />
    </span>
  )
}

interface LargeStepViewProps {
  step: LargeStep
  index: number
  stepCount: number
  isLast: boolean
}

function LargeStepView({ step: { workshop, daysLeft, month, anchor }, index, stepCount, isLast }: LargeStepViewProps) {
  const date = getEventTicketDate(workshop.eventDate, workshop.eventEndDate)!
  const place = workshop.location === 'En ligne' ? 'en ligne' : workshop.location

  return (
    <article className="path-step" id={anchor} data-side={sideOf(index)}>
      <PathLine d={largeStepLine(index, isLast, stepCount)} />
      <p className="path-date" data-tone={workshop.tone ?? 'lilac'}>
        <time dateTime={workshop.eventDate}>
          <b>{date.day}</b> {date.month} {month.year}
        </time>
      </p>
      <TimeLeft days={daysLeft} isNext={index === 0} />
      <Reveal side={sideOf(index)} className="path-box">
        <a className="path-card" href={`/events/${workshop.id}`}>
          <Picture workshop={workshop} />
          <span>
            {workshop.level && <span className="path-tag">{getEventLevelCopy(workshop.level).label}</span>}
            <h2>{workshop.title}</h2>
            <span className="path-card__time">{[date.weekday, date.hours].join(', ')}{place && `, ${place}`}</span>
            <span className="soft-link">Réserver ma place</span>
          </span>
        </a>
      </Reveal>
    </article>
  )
}

function TimeLeft({ days, isNext }: { days: number; isNext: boolean }) {
  if (days > 1) {
    return <p className="path-aside"><small>{isNext ? 'Le prochain, dans' : 'Dans'}</small> {days} jours</p>
  }
  const word = days === 1 ? 'demain' : 'aujourd’hui'
  return (
    <p className="path-aside">
      {isNext ? <><small>Le prochain,</small> {word}</> : word.charAt(0).toUpperCase() + word.slice(1)}
    </p>
  )
}

function MonthStepView({ step, index }: { step: MonthStep; index: number }) {
  const { month, tone, workshops, isContinued, anchor } = step
  const titleId = `mois-${month.anchor}`

  return (
    <section className="path-step path-step--month" id={anchor} aria-labelledby={titleId} data-side={sideOf(index)}>
      <PathLine d={`M${xOf(index)} 0V100`} />
      <h2 className="path-date" id={titleId} data-tone={tone}>
        <span>{month.name} {month.year && <small>{month.year}</small>}</span>
      </h2>
      <p className="path-aside">{isContinued ? otherCountLabel(workshops.length) : countLabel(workshops.length)}</p>
      <Reveal side={sideOf(index)} className="path-box">
        <ul>
          {workshops.map(workshop => <MonthRow key={workshop.id} workshop={workshop} />)}
        </ul>
      </Reveal>
    </section>
  )
}

function MonthRow({ workshop }: { workshop: PathWorkshop }) {
  const date = getEventTicketDate(workshop.eventDate, workshop.eventEndDate)!
  return (
    <li>
      <a className="path-row" href={`/events/${workshop.id}`}>
        <time dateTime={workshop.eventDate}>
          <b>{date.day}</b> {date.weekday.slice(0, 3).toLowerCase()}.
        </time>
        <Picture workshop={workshop} />
        <span>
          <h3>{workshop.title}</h3>
          <span className="path-row__time">{date.hours}</span>
        </span>
        <ChevronRight aria-hidden="true" strokeWidth={4} />
      </a>
    </li>
  )
}

function Subscription({ feedUrl }: { feedUrl: string }) {
  const links = buildFeedSubscriptionLinks(feedUrl)
  const newTab = { target: '_blank', rel: 'noopener noreferrer' }

  return (
    <section className="soft-wrap">
      <div className="path-agenda">
        <img src="/covers/pages/perso-buste.svg" alt="" width="700" height="760" loading="lazy" />
        <div>
          <h2>Je te garde la date ?</h2>
          <p>Abonne-toi une fois : chaque nouvel atelier se pose tout seul dans ton agenda.</p>
          <div>
            <a className="soft-button soft-button--outline soft-button--small" href={links.google} {...newTab}>Google Agenda</a>
            <a className="soft-button soft-button--outline soft-button--small" href={links.apple}>Apple Calendrier</a>
            <a className="soft-button soft-button--outline soft-button--small" href={links.outlook} {...newTab}>Outlook</a>
          </div>
        </div>
      </div>
    </section>
  )
}

function PastPath({ workshops, count }: { workshops: PathWorkshop[]; count: number }) {
  if (count === 0) return null

  return (
    <section className="soft-wrap path-past">
      <div className="soft-head">
        <h2>Le chemin déjà parcouru</h2>
        <a className="soft-link" href="/events">{count > 1 ? `Voir les ${count} ateliers` : 'Voir tous les événements'}</a>
      </div>
      <ul>
        {workshops.map((workshop, index) => (
          <motion.li
            key={workshop.id}
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.05 }}
          >
            <a href={`/events/${workshop.id}`}>
              <Picture workshop={workshop} />
              <time dateTime={workshop.eventDate}>{formatEventMediumDate(workshop.eventDate)}</time>
              <h3>{workshop.title}</h3>
              {workshop.hasReplay && <span className="path-tag">Replay disponible</span>}
            </a>
          </motion.li>
        ))}
      </ul>
    </section>
  )
}
