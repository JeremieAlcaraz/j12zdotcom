export interface WelcomeSettings {
  nickname: string
  audioEnabled: boolean
}

export interface WelcomeModalProps {
  isOpen: boolean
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
