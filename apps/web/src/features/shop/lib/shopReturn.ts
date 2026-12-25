const KEY = 'shop-return'

/** Mémorise la page de la boutique (rayon et recherche compris) d'où part la visite d'une fiche. */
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
    return saved && /^\/shop(\/catalogue)?(\?|$)/.test(saved) ? saved : '/shop'
  } catch {
    return '/shop'
  }
}
