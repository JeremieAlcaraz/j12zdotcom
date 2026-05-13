import type { EventHost } from './types'

export const DEFAULT_EVENT_HOST_AVATAR = {
  webp: '/images/jeremie-avatar.webp',
  jpg: '/images/jeremie-avatar.jpg',
  png: '/images/jeremie-avatar.png',
} as const

export const DEFAULT_EVENT_HOST: EventHost = {
  name: 'Jérémie Alcaraz',
  avatar: DEFAULT_EVENT_HOST_AVATAR.webp,
  role: 'Organisateur',
}
