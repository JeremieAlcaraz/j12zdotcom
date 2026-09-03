import { describe, expect, test } from 'bun:test'

import {
  EVENT_LEVEL_COPY,
  EVENT_LEVEL_FAQ_ITEMS,
  formatAcceptedPlans,
  getEventLevelAccessibilityLabel,
} from './eventLevels.ts'

describe('event level public copy', () => {
  test('maps every canonical level to explicit French guidance', () => {
    expect(Object.keys(EVENT_LEVEL_COPY)).toEqual([
      'novice',
      'beginner',
      'intermediate',
      'advanced',
    ])

    expect(EVENT_LEVEL_COPY.novice).toMatchObject({
      label: 'Novice',
      shortDescription: 'Aucun prérequis : l’atelier est guidé pas à pas.',
    })
    expect(getEventLevelAccessibilityLabel('beginner')).toBe(
      'Accessible dès le niveau Débutant',
    )
  })

  test('provides one FAQ answer per level plus prerequisite guidance', () => {
    for (const level of Object.keys(EVENT_LEVEL_COPY)) {
      const item = EVENT_LEVEL_FAQ_ITEMS.find(candidate => candidate.id === level)
      expect(item?.question).toContain(EVENT_LEVEL_COPY[level].label)
      expect(item?.answer).toContain(EVENT_LEVEL_COPY[level].shortDescription)
    }

    expect(EVENT_LEVEL_FAQ_ITEMS.some(item => item.id === 'paid-tools')).toBe(true)
    expect(EVENT_LEVEL_FAQ_ITEMS.some(item => item.id === 'preparation')).toBe(true)
  })

  test('formats accepted paid plans in natural French', () => {
    expect(formatAcceptedPlans(['plus'])).toBe('Plus')
    expect(formatAcceptedPlans(['plus', 'business'])).toBe('Plus ou Business')
    expect(formatAcceptedPlans(['team-plan'])).toBe('Team Plan')
  })
})
