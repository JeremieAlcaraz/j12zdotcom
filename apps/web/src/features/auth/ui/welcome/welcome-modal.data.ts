import type { ThemeConfig, WelcomeTheme } from './welcome-modal.types'

export const THEMES: Record<WelcomeTheme, ThemeConfig> = {
  marshmallow: {
    id: 'marshmallow',
    name: 'Marshmallow Rose 🌸',
    label: 'Rose',
    vars: {
      '--welcome-accent': 'var(--ds-primary)',
      '--welcome-accent-strong': 'color-mix(in srgb, var(--ds-primary) 38%, var(--ds-text))',
      '--welcome-accent-soft': 'color-mix(in srgb, var(--ds-primary) 16%, var(--ds-bg))',
      '--welcome-accent-muted': 'color-mix(in srgb, var(--ds-primary) 58%, transparent)',
      '--welcome-shape': 'color-mix(in srgb, var(--ds-primary) 32%, transparent)',
      '--welcome-glow-a': 'color-mix(in srgb, var(--ds-primary) 26%, transparent)',
      '--welcome-glow-b': 'color-mix(in srgb, var(--ds-secondary) 20%, transparent)',
    },
  },
  lavender: {
    id: 'lavender',
    name: 'Brume Lilas 💜',
    label: 'Lilas',
    vars: {
      '--welcome-accent': 'var(--ds-secondary)',
      '--welcome-accent-strong': 'color-mix(in srgb, var(--ds-secondary) 38%, var(--ds-text))',
      '--welcome-accent-soft': 'color-mix(in srgb, var(--ds-secondary) 16%, var(--ds-bg))',
      '--welcome-accent-muted': 'color-mix(in srgb, var(--ds-secondary) 58%, transparent)',
      '--welcome-shape': 'color-mix(in srgb, var(--ds-secondary) 32%, transparent)',
      '--welcome-glow-a': 'color-mix(in srgb, var(--ds-secondary) 24%, transparent)',
      '--welcome-glow-b': 'color-mix(in srgb, var(--ds-primary) 16%, transparent)',
    },
  },
  peach: {
    id: 'peach',
    name: 'Pêche Veloutée 🍑',
    label: 'Pêche',
    vars: {
      '--welcome-accent': 'var(--ds-warning)',
      '--welcome-accent-strong': 'color-mix(in srgb, var(--ds-warning) 34%, var(--ds-text))',
      '--welcome-accent-soft': 'color-mix(in srgb, var(--ds-warning) 15%, var(--ds-bg))',
      '--welcome-accent-muted': 'color-mix(in srgb, var(--ds-warning) 54%, transparent)',
      '--welcome-shape': 'color-mix(in srgb, var(--ds-warning) 30%, transparent)',
      '--welcome-glow-a': 'color-mix(in srgb, var(--ds-warning) 22%, transparent)',
      '--welcome-glow-b': 'color-mix(in srgb, var(--ds-primary) 14%, transparent)',
    },
  },
  mint: {
    id: 'mint',
    name: 'Nuage Mentholé 🍃',
    label: 'Menthe',
    vars: {
      '--welcome-accent': 'var(--ds-success)',
      '--welcome-accent-strong': 'color-mix(in srgb, var(--ds-success) 36%, var(--ds-text))',
      '--welcome-accent-soft': 'color-mix(in srgb, var(--ds-success) 14%, var(--ds-bg))',
      '--welcome-accent-muted': 'color-mix(in srgb, var(--ds-success) 52%, transparent)',
      '--welcome-shape': 'color-mix(in srgb, var(--ds-success) 28%, transparent)',
      '--welcome-glow-a': 'color-mix(in srgb, var(--ds-success) 20%, transparent)',
      '--welcome-glow-b': 'color-mix(in srgb, var(--ds-accent) 16%, transparent)',
    },
  },
  honey: {
    id: 'honey',
    name: 'Miel Doré 🍯',
    label: 'Miel',
    vars: {
      '--welcome-accent': 'var(--ds-accent)',
      '--welcome-accent-strong': 'color-mix(in srgb, var(--ds-accent) 36%, var(--ds-text))',
      '--welcome-accent-soft': 'color-mix(in srgb, var(--ds-accent) 14%, var(--ds-bg))',
      '--welcome-accent-muted': 'color-mix(in srgb, var(--ds-accent) 52%, transparent)',
      '--welcome-shape': 'color-mix(in srgb, var(--ds-accent) 28%, transparent)',
      '--welcome-glow-a': 'color-mix(in srgb, var(--ds-accent) 22%, transparent)',
      '--welcome-glow-b': 'color-mix(in srgb, var(--ds-warning) 16%, transparent)',
    },
  },
}

export const AVATARS = [
  { char: '🥰', label: 'Câlin' },
  { char: '🐱', label: 'Minou' },
  { char: '🌸', label: 'Fleur' },
  { char: '🧸', label: 'Ourson' },
  { char: '🐑', label: 'Mouton' },
  { char: '🐰', label: 'Lapinous' },
  { char: '☁️', label: 'Nuage' },
  { char: '🧁', label: 'Cupcake' },
  { char: '🍰', label: 'Gâteau' },
  { char: '🦢', label: 'Cygne' },
] as const

export const INTENTIONS = [
  "Prendre le temps d'écouter les battements de mon coeur ✨",
  "M'autoriser une pause méritée dans la douceur d'un cocon ☁️",
  "Savourer l'instant présent sans culpabiliser 🌸",
  'Semer des pensées positives et cultiver la bienveillance 🧸',
  "Ralentir mon rythme de vie, un souffle doux après l'autre 🌿",
  'Accueillir mes émotions avec tendresse et compassion 🥐',
] as const

export const SVG_HEART =
  'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'
export const SVG_CLOUD =
  'M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04 2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96z'
export const SVG_STAR =
  'M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'
