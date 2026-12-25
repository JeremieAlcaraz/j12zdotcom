import type { PageTone } from '@shared/types/pageTone'

/** Dessins des replays, par événement. Un replay absent d'ici garde sa couverture. */
export const EVENT_DRAWINGS: Record<string, { src: string; tone: PageTone }> = {
  'second-cerveau-notion-version-legere-aout-2026': { src: '/covers/pages/replay-cerveau.svg', tone: 'lilac' },
  'productivite-douce-planifier-sans-epuiser-juillet-2026': { src: '/covers/pages/replay-planifier.svg', tone: 'blue' },
  'h-ia-loween-liberons-les-fantomes-de-ta-productivite-avec': { src: '/covers/pages/replay-halloween.svg', tone: 'violet' },
}
