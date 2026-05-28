export type WelcomeEventParticipationDecision = 'confirm' | 'decline'

export interface WelcomeEventContext {
  slug: string
  title: string
  dateLabel?: string
  image?: string
  format?: string
  returnTo: string
}

export interface WelcomeSettings {
  nickname: string
  avatarImage?: string
  audioEnabled: boolean
  eventParticipationDecision?: WelcomeEventParticipationDecision
}

export interface WelcomeModalProps {
  isOpen: boolean
  initialAvatarUrl?: string
  eventContext?: WelcomeEventContext | null
  onComplete: (settings: WelcomeSettings) => void | Promise<void>
}

export type FloatingShape = {
  id: number
  top: number
  left: number
  size: number
  delay: number
  duration: number
  opacity: number
  rotation: number
}
