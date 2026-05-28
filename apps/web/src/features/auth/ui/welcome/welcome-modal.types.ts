export interface WelcomeSettings {
  nickname: string
  avatarImage?: string
  audioEnabled: boolean
}

export interface WelcomeModalProps {
  isOpen: boolean
  initialAvatarUrl?: string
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
