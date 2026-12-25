const KEY = 'shop-return'

/** Mémorise la page (boutique avec son rayon et sa recherche, ou accompagnement) d'où part la visite d'une fiche. */
export const rememberShopPage = (): void => {
  try {
    sessionStorage.setItem(KEY, window.location.pathname + window.location.search)
  } catch {
    // Stockage indisponible : le retour mène à /shop.
  }
}

export const shopReturnHref = (): string => {
  try {
    const saved = sessionStorage.getItem(KEY)
    return saved && /^\/(shop|accompagnement)\/?(\?|$)/.test(saved) ? saved : '/shop'
  } catch {
    return '/shop'
  }
}
