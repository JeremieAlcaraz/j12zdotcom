export type WizardData = {
  name: string
  role?: string
  avatar?: string // data URL
  type?: 'text' | 'video'
  quote?: string
  videoUrl?: string
  videoDuration?: number
  rating?: number
  offerType?: string
  offerSlugs?: string[]
}
