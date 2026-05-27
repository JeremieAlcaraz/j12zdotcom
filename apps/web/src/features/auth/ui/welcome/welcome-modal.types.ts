export type WelcomeTheme = 'marshmallow' | 'lavender' | 'peach' | 'mint' | 'honey'
export type WelcomeElementsType = 'hearts' | 'clouds' | 'stars' | 'bubbles'

export interface WelcomeSettings {
  nickname: string
  avatar: string
  theme: WelcomeTheme
  intention: string
  elementsType: WelcomeElementsType
  audioEnabled: boolean
}

export interface WelcomeModalProps {
  isOpen: boolean
  onComplete: (settings: WelcomeSettings) => void
}

export type WelcomeThemeVars = Record<`--welcome-${string}`, string>

export interface ThemeConfig {
  id: WelcomeTheme
  name: string
  label: string
  vars: WelcomeThemeVars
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
