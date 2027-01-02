import { isPastEvent } from '@/content/visibility'
import type { PageTone } from '@shared/types/pageTone'
import type { EventLevel } from '../model/types'
import { getEventTicketDate, getParisDay } from './formatDate'

const LARGE_STEP_COUNT = 3
const RECENT_PAST_COUNT = 5
const DAY_MS = 24 * 60 * 60 * 1000
const MONTH_TONES: PageTone[] = ['lilac', 'blue', 'sun', 'pale', 'violet']

/** Le strict nécessaire pour une étape : la page en envoie une trentaine au navigateur. */
export interface PathWorkshop {
  id: string
  title: string
  eventDate: string
  eventEndDate?: string
  lifecycleStatus?: 'upcoming' | 'past' | 'archived' | 'active'
  location?: string
  level?: EventLevel
  hasReplay: boolean
  image: string
  /** Fond du dessin ; sans lui, `image` est une couverture plein cadre. */
  tone?: PageTone
}

export interface PathMonth {
  /** Ancre unique, même quand le chemin passe deux fois par le même mois. Ex : `fevrier-2027`. */
  anchor: string
  /** Ex : `Février`. */
  name: string
  /** Seulement quand ce n'est pas l'année en cours. */
  year: number | null
}

export interface LargeStep {
  workshop: PathWorkshop
  daysLeft: number
  month: PathMonth
  /** Présente sur la première étape de chaque mois. */
  anchor?: string
}

export interface MonthStep {
  month: PathMonth
  tone: PageTone
  workshops: PathWorkshop[]
  /** Le mois a commencé dans les grandes étapes. */
  isContinued: boolean
  anchor?: string
}

export interface WorkshopPath {
  upcomingCount: number
  largeSteps: LargeStep[]
  monthSteps: MonthStep[]
  /** Vide tant que les grandes étapes suffisent. */
  jumps: { month: PathMonth; count: number }[]
  lastMonth: PathMonth | null
  recentPast: PathWorkshop[]
  pastCount: number
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** Jours de calendrier à Paris, sans dépendre de l'heure ni du changement d'heure. */
export function countDaysLeft(eventDate: string, now: number): number {
  const event = getParisDay(eventDate)
  const today = getParisDay(now)
  if (!event || !today) return 0

  const days = (Date.UTC(event.year, event.month, event.day) - Date.UTC(today.year, today.month, today.day)) / DAY_MS
  // Un atelier de fin de soirée reste sur le chemin un peu après minuit.
  return Math.max(0, days)
}

function getPathMonth(eventDate: string, now: number): PathMonth {
  const date = getEventTicketDate(eventDate)!
  const slug = date.month.normalize('NFD').replace(/\p{Diacritic}/gu, '')
  const year = Number(date.year)
  return {
    anchor: `${slug}-${year}`,
    name: capitalize(date.month),
    year: year === getParisDay(now)?.year ? null : year,
  }
}

export function buildWorkshopPath(workshops: PathWorkshop[], now: number): WorkshopPath {
  const dated = workshops
    .filter(({ eventDate }) => getParisDay(eventDate))
    .sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime())
  const isPast = ({ lifecycleStatus, eventDate }: PathWorkshop) =>
    isPastEvent({ lifecycleStatus, eventDate, now: new Date(now) })
  const past = dated.filter(isPast).reverse()
  const upcoming = dated.filter(workshop => !isPast(workshop))

  const months: { month: PathMonth; workshops: PathWorkshop[] }[] = []
  for (const workshop of upcoming) {
    const month = getPathMonth(workshop.eventDate, now)
    const current = months.at(-1)
    if (current?.month.anchor === month.anchor) current.workshops.push(workshop)
    else months.push({ month, workshops: [workshop] })
  }

  const large = upcoming.slice(0, LARGE_STEP_COUNT)
  const largeSteps = months.flatMap(({ month, workshops }) =>
    workshops
      .filter(workshop => large.includes(workshop))
      .map((workshop, index) => ({
        workshop,
        daysLeft: countDaysLeft(workshop.eventDate, now),
        month,
        anchor: index === 0 ? month.anchor : undefined,
      }))
  )
  const monthSteps = months
    .map(({ month, workshops }) => {
      const rest = workshops.filter(workshop => !large.includes(workshop))
      const isContinued = rest.length < workshops.length
      return { month, workshops: rest, isContinued, anchor: isContinued ? undefined : month.anchor }
    })
    .filter(step => step.workshops.length > 0)
    .map((step, index) => ({ ...step, tone: MONTH_TONES[index % MONTH_TONES.length] }))

  return {
    upcomingCount: upcoming.length,
    largeSteps,
    monthSteps,
    jumps: monthSteps.length > 0 ? months.map(({ month, workshops }) => ({ month, count: workshops.length })) : [],
    lastMonth: months.at(-1)?.month ?? null,
    recentPast: past.slice(0, RECENT_PAST_COUNT),
    pastCount: past.length,
  }
}
