import type { Event } from '../types/event'

export const demoEvents: Event[] = [
  {
    title: 'Automatise ton workflow Notion',
    subtitle: 'De zéro à productif en 1h',
    type: 'Notion Meetup',
    meta: { day: '30', month: 'AVR', year: '2026', weekday: 'Jeudi', location: 'Online', time: '19h00', format: 'Online', timezone: 'CET' },
    mascot: { posture: 'pointing' },
  },
  {
    title: 'Construis tes premiers workflows n8n',
    subtitle: 'Automatisation no-code pour créatifs',
    type: 'n8n Session',
    meta: { day: '15', month: 'MAI', year: '2026', weekday: 'Vendredi', location: 'Montpellier', time: '18h30', format: 'Présentiel', timezone: 'CET' },
    mascot: { posture: 'waving' },
  },
  {
    title: 'Design System pour makers solo',
    subtitle: 'Composants, tokens, documentation',
    type: 'Workshop',
    meta: { day: '7', month: 'JUN', year: '2026', weekday: 'Dimanche', location: 'Online', time: '14h00', format: 'Online', timezone: 'CET' },
    mascot: { posture: 'neutral' },
  },
]
