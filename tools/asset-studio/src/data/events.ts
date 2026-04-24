import type { Event } from '../types/event'

export const sampleEvents: Event[] = [
  {
    title: 'Automatise ton workflow Notion',
    subtitle: 'De zéro à productif en 1h',
    type: 'Notion Meetup',
    meta: {
      day: '30',
      month: 'AVR',
      year: '2026',
      weekday: 'Jeudi',
      location: 'Online',
      time: '19h00',
      format: 'Online',
      timezone: 'CET',
      layout: 'inline',
    },
    mascot: {
      posture: 'pointing',
    },
  },
  {
    title: 'Construis tes premiers workflows n8n',
    subtitle: 'Automatisation no-code pour créatifs',
    type: 'n8n Session',
    meta: {
      day: '15',
      month: 'MAI',
      year: '2026',
      weekday: 'Vendredi',
      location: 'Montpellier',
      time: '18h30',
      format: 'Présentiel',
      timezone: 'CET',
      layout: 'badge',
    },
    mascot: {
      posture: 'waving',
    },
  },
  {
    title: 'Design System pour makers solo',
    type: 'Workshop',
    meta: {
      day: '7',
      month: 'JUN',
      year: '2026',
      weekday: 'Dimanche',
      location: 'Online',
      time: '14h00',
      format: 'Online',
      timezone: 'CET',
      layout: 'inline',
    },
    mascot: {
      posture: 'neutral',
    },
  },
]

export const defaultEvent = sampleEvents[0]
