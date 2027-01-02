import { describe, expect, it } from 'bun:test'
import { buildWorkshopPath, countDaysLeft } from './workshopPath.ts'

const at = date => new Date(date).getTime()
const NOW = at('2027-01-02T10:00:00+01:00')
const DAY = 24 * 60 * 60 * 1000

const workshop = (eventDate, extra) => ({
  id: eventDate,
  title: 'Atelier',
  eventDate,
  lifecycleStatus: 'upcoming',
  hasReplay: false,
  image: '/a.svg',
  ...extra,
})
const on = (...days) => days.map(day => workshop(`${day}T11:00:00+01:00`))
/** Un atelier tous les neuf jours à partir du 13 janvier. */
const series = count =>
  Array.from({ length: count }, (_, index) => workshop(new Date(at('2027-01-13T11:00:00+01:00') + index * 9 * DAY).toISOString()))

const summary = path => ({
  large: path.largeSteps.map(step => step.workshop.id.slice(0, 10)),
  months: path.monthSteps.map(step => [step.month.anchor, step.workshops.length]),
  jumps: path.jumps.map(({ month, count }) => [month.anchor, count]),
})

describe('découpage du chemin', () => {
  it('sans atelier, ne garde que le passé', () => {
    const path = buildWorkshopPath(on('2026-09-10'), NOW)
    expect(summary(path)).toEqual({ large: [], months: [], jumps: [] })
    expect(path).toMatchObject({ upcomingCount: 0, lastMonth: null, pastCount: 1 })
    expect(buildWorkshopPath([], NOW)).toMatchObject({ upcomingCount: 0, pastCount: 0, recentPast: [] })
  })

  it('jusqu’à 3 ateliers, que des grandes étapes et aucun bouton', () => {
    expect(summary(buildWorkshopPath(on('2027-01-13'), NOW))).toEqual({ large: ['2027-01-13'], months: [], jumps: [] })

    const path = buildWorkshopPath(on('2027-03-10', '2027-01-13', '2027-02-10'), NOW)
    expect(summary(path)).toEqual({ large: ['2027-01-13', '2027-02-10', '2027-03-10'], months: [], jumps: [] })
    expect(path.largeSteps.map(step => step.daysLeft)).toEqual([11, 39, 67])
    expect(path.lastMonth).toEqual({ anchor: 'mars-2027', name: 'Mars', year: null })
  })

  it('le quatrième atelier ouvre une étape par mois et les boutons', () => {
    expect(summary(buildWorkshopPath(on('2027-01-13', '2027-01-21', '2027-01-28', '2027-02-04'), NOW))).toEqual({
      large: ['2027-01-13', '2027-01-21', '2027-01-28'],
      months: [['fevrier-2027', 1]],
      jumps: [['janvier-2027', 3], ['fevrier-2027', 1]],
    })
  })

  it('un mois partagé garde une seule ancre, sur sa première grande étape', () => {
    const path = buildWorkshopPath(on('2027-01-13', '2027-02-04', '2027-02-10', '2027-02-18'), NOW)
    expect(path.largeSteps.map(step => step.anchor)).toEqual(['janvier-2027', 'fevrier-2027', undefined])
    expect(path.monthSteps).toMatchObject([{ isContinued: true, anchor: undefined }])
    expect(path.jumps.map(jump => jump.count)).toEqual([1, 3])
  })

  it('20 ateliers : aucun perdu, et chaque bouton a une seule ancre', () => {
    const path = buildWorkshopPath(series(20), NOW)
    const steps = [...path.largeSteps, ...path.monthSteps]
    const ids = [...path.largeSteps.map(step => step.workshop.id), ...path.monthSteps.flatMap(step => step.workshops.map(({ id }) => id))]
    expect(ids).toEqual(series(20).map(({ id }) => id))
    expect(path.jumps.reduce((total, jump) => total + jump.count, 0)).toBe(20)
    expect(steps.map(step => step.anchor).filter(Boolean)).toEqual(path.jumps.map(jump => jump.month.anchor))
  })

  it('garde tous les ateliers du même jour, samedi compris', () => {
    const morning = workshop('2027-02-06T10:00:00+01:00')
    const evening = workshop('2027-02-06T18:00:00+01:00')
    expect(buildWorkshopPath([evening, morning], NOW).largeSteps.map(step => step.workshop.id)).toEqual([morning.id, evening.id])

    const path = buildWorkshopPath([...on('2027-01-13', '2027-01-21', '2027-01-28'), evening, morning], NOW)
    expect(path.monthSteps[0].workshops.map(({ id }) => id)).toEqual([morning.id, evening.id])
  })

  it('au changement d’année, montre l’année et distingue les mois du même nom', () => {
    const path = buildWorkshopPath(on('2027-01-13', '2027-06-10', '2027-12-09', '2028-01-12'), NOW)
    expect(path.jumps.map(({ month }) => [month.anchor, month.year])).toEqual([
      ['janvier-2027', null],
      ['juin-2027', null],
      ['decembre-2027', null],
      ['janvier-2028', 2028],
    ])
    expect(path.lastMonth).toMatchObject({ name: 'Janvier', year: 2028 })
  })

  it('range les ateliers au mois de Paris', () => {
    // Déjà février à Paris, encore janvier en UTC.
    expect(buildWorkshopPath([workshop('2027-01-31T23:30:00Z')], NOW).lastMonth.anchor).toBe('fevrier-2027')
  })

  it('un atelier fini quitte le chemin et rejoint les 5 derniers passés', () => {
    const workshops = [...on('2026-04-09', '2026-05-07', '2026-06-18', '2026-07-16', '2026-08-27'), ...on('2027-01-13')]
    expect(buildWorkshopPath(workshops, at('2027-01-13T12:30:00+01:00')).upcomingCount).toBe(1)

    const path = buildWorkshopPath(workshops, at('2027-01-13T13:30:00+01:00'))
    expect(path).toMatchObject({ upcomingCount: 0, pastCount: 6 })
    expect(path.recentPast.map(({ id }) => id.slice(0, 10))).toEqual(['2027-01-13', '2026-08-27', '2026-07-16', '2026-06-18', '2026-05-07'])
  })
})

describe('jours restants, à l’heure de Paris', () => {
  it('compte les jours de calendrier, pas les heures', () => {
    const event = '2027-01-13T11:00:00+01:00'
    expect(countDaysLeft(event, at('2027-01-13T00:10:00+01:00'))).toBe(0)
    expect(countDaysLeft(event, at('2027-01-12T23:50:00+01:00'))).toBe(1)
    // Le 12 au soir en UTC, déjà le 13 à Paris.
    expect(countDaysLeft(event, at('2027-01-12T23:10:00Z'))).toBe(0)
  })

  it('reste juste aux changements d’heure et d’année', () => {
    expect(countDaysLeft('2027-03-29T11:00:00+02:00', at('2027-03-27T23:30:00+01:00'))).toBe(2)
    expect(countDaysLeft('2027-11-01T11:00:00+01:00', at('2027-10-30T00:30:00+02:00'))).toBe(2)
    expect(countDaysLeft('2027-01-01T11:00:00+01:00', at('2026-12-31T12:00:00+01:00'))).toBe(1)
  })

  it('un atelier de fin de soirée ne devient jamais négatif après minuit', () => {
    expect(countDaysLeft('2027-01-12T23:00:00+01:00', at('2027-01-13T00:30:00+01:00'))).toBe(0)
  })
})
