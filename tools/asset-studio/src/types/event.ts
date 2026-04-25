export type MascotPosture = 'pointing' | 'waving' | 'neutral'
export type CoverFormat = 'og' | 'card'

export type MetaLayout = 'inline' | 'badge' | 'stack'

export type EventType =
  | 'Atelier'
  | 'Masterclass'
  | string

export type EventMeta = {
  day: string
  month: string
  year?: string
  weekday?: string
  location?: string
  time?: string
  format?: 'Online' | 'Présentiel' | 'Hybride' | string
  timezone?: string
  layout?: MetaLayout
}

export type Mascot = {
  posture: MascotPosture
}

export type Event = {
  title: string
  subtitle?: string
  type: EventType
  meta: EventMeta
  mascot?: Mascot
}
