import { describe, expect, test } from 'bun:test'
import { splitEventBody } from './eventSections'
import { illustrateSteps } from '../model/workshop-pages'
import { formatEventShortDate, getEventTicketDate } from './formatDate'

const body = `Une introduction.

## Est-ce pour toi ?

- Tu débutes.
- Tu es curieux.

## Ce qu'on va faire ensemble

- Essayer.
- Repérer.

## Les petites infos pratiques

- **Date** : Mercredi 13 janvier 2027
- **Heure** : 11h à 12h
- **Prix** : Gratuit

---

Un dernier mot.`

describe('event body sections', () => {
  test('gives steps and audience their own place and keeps the rest', () => {
    const { steps, audience, rest } = splitEventBody(body)
    expect(steps).toEqual(['Essayer.', 'Repérer.'])
    expect(audience).toEqual(['Tu débutes.', 'Tu es curieux.'])
    expect(rest).toBe('Une introduction.\n\n## Les petites infos pratiques\n\n- **Prix** : Gratuit\n\nUn dernier mot.')
  })

  test('drops a practical section already written on the ticket, whatever the rule', () => {
    const { rest } = splitEventBody('## Les petites infos pratiques\n\n- **Heure** : 11h\n\n***\n\nÀ bientôt.')
    expect(rest).toBe('À bientôt.')
  })

  test('moves needs and takeaways to the questions', () => {
    const { needs, takeaways, rest } = splitEventBody('## Prérequis\n\n- Un compte Notion\n\n## Ce que tu vas emporter\n\n- Un modèle')
    expect([needs, takeaways, rest]).toEqual([['Un compte Notion'], ['Un modèle'], ''])
  })

  test('reads the short summary and the takeaway sentence', () => {
    const { summary, takeaway, rest } = splitEventBody('## En deux mots\n\nUn atelier.\n\n## Tu repars avec\n\nTu repars avec un modèle.')
    expect([summary, takeaway, rest]).toEqual(['Un atelier.', 'Tu repars avec un modèle.', ''])
  })

  test('draws three steps by theme, never another number', () => {
    expect(illustrateSteps(['a', 'b', 'c'], ['notion', 'ai'])?.map(step => step.text)).toEqual(['a', 'b', 'c'])
    expect(illustrateSteps(['a', 'b', 'c'], ['notion', 'automatisation'])?.[1].image).toContain('etape-automatiser')
    expect(illustrateSteps(['a', 'b'], [])).toBeNull()
  })

  test('leaves long or compound lists in the text', () => {
    const { steps, rest } = splitEventBody('## Ce que tu vas apprendre\n\n- Un · Deux\n- Trois')
    expect(steps).toEqual([])
    expect(rest).toContain('- Un · Deux')
  })
})

describe('event ticket date', () => {
  test('reads the date in Paris time', () => {
    expect(getEventTicketDate('2027-01-13T10:00:00Z', '2027-01-13T11:00:00Z')).toEqual({
      weekday: 'Mercredi', day: '13', month: 'janvier', year: '2027', hours: '11\u00a0h à 12\u00a0h',
    })
    expect(getEventTicketDate('2026-09-10T12:30:00+02:00')?.hours).toBe('12\u00a0h\u00a030')
    expect(formatEventShortDate('2027-02-10T11:00:00+01:00')).toBe('Mer. 10 février, 11\u00a0h')
    expect(getEventTicketDate('bientôt')).toBeNull()
  })
})
