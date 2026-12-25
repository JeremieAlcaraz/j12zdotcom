import type { PageTone } from '@shared/types/pageTone'

export type ArticleDrawing = { src: string; tone: PageTone; featuredSrc?: string }

const folder = '/covers/pages'

/** Dessins des articles, par slug. Un article absent d'ici garde sa couverture. */
export const ARTICLE_DRAWINGS: Record<string, ArticleDrawing> = {
  'organiser-sa-semaine-sans-se-durcir': {
    src: `${folder}/blog-semaine-carte.svg`,
    featuredSrc: `${folder}/blog-semaine.svg`,
    tone: 'lilac',
  },
  'productivite-douce': { src: `${folder}/blog-douceur.svg`, tone: 'violet' },
  'love-coins': { src: `${folder}/blog-coins.svg`, tone: 'pale' },
}
