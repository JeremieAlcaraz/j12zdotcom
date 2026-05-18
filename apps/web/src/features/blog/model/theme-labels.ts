export const BLOG_THEME_LABELS: Record<string, string> = {
  creativite: 'Créativité',
  numerique: 'Numérique',
  'prendre-soin': 'Prendre soin',
  productivite: 'Productivité',
  notion: 'Notion',
  automatisation: 'Automatisation',
  ai: 'IA',
  organisation: 'Organisation',
  freelance: 'Freelance',
  sante: 'Santé',
  design: 'Design',
  systemes: 'Systèmes',
  lenteur: 'Lenteur',
  pensee: 'Pensée',
  rituels: 'Rituels',
  outils: 'Outils',
}

export function getBlogThemeLabel(theme: string | undefined) {
  return theme ? BLOG_THEME_LABELS[theme] ?? theme : 'Article'
}
