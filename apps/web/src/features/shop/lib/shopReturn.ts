const KEY = 'shop-return'

/** Page d'accompagnement qui présente chaque offre : retour d'une fiche ouverte directement. */
const HOME_PAGES: Record<string, string> = {
  'coaching-notion': '/accompagnement/notion',
  'formation-notion': '/accompagnement/notion',
  'integration-notion': '/accompagnement/notion',
  'formation-communication-ia': '/accompagnement/ia',
}

/** Mémorise la page (boutique avec son rayon et sa recherche, ou accompagnement) d'où part la visite d'une fiche. */
export const rememberShopPage = (): void => {
  try {
    sessionStorage.setItem(KEY, window.location.pathname + window.location.search)
  } catch {
    // Stockage indisponible : le retour mène à la page par défaut de la fiche.
  }
}

export const shopReturnHref = (slug = ''): string => {
  const fallback = HOME_PAGES[slug] ?? '/shop'
  try {
    const saved = sessionStorage.getItem(KEY)
    return saved && /^\/(shop|accompagnement(\/(notion|ia))?)\/?(\?|$)/.test(saved) ? saved : fallback
  } catch {
    return fallback
  }
}
