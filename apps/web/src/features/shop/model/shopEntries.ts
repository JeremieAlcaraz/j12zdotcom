import type { ShopProduct } from './types'

export type ShopEntryId = 'me-former' | 'faire-installer' | 'm-equiper'

export type ShopEntry = {
  id: ShopEntryId
  title: string
  teaser: string
  description: string
}

export const SHOP_ENTRIES: readonly ShopEntry[] = [
  {
    id: 'me-former',
    title: 'Me former',
    teaser: 'Formation et coaching',
    description: 'Tu veux apprendre et rester autonome. On avance ensemble, sur ton espace et tes vrais sujets.',
  },
  {
    id: 'faire-installer',
    title: 'Faire installer',
    teaser: 'Intégration sur devis',
    description: 'Tu préfères déléguer. Je construis ton espace, je relie tes outils et je te transmets le tout.',
  },
  {
    id: 'm-equiper',
    title: 'M’équiper',
    teaser: 'À utiliser tout de suite',
    description: 'Ce qu’il te faut pour avancer à ton rythme, sans rendez-vous.',
  },
]

const ENTRY_BY_OFFER_TYPE: Record<string, ShopEntryId> = {
  formation: 'me-former',
  coaching: 'me-former',
  ateliers: 'me-former',
  integration: 'faire-installer',
}

/** Toute offre sans type connu tombe dans « M’équiper » : aucune offre publiée ne peut disparaître du listing. */
export const getShopEntryId = (product: Pick<ShopProduct, 'offerType'>): ShopEntryId =>
  ENTRY_BY_OFFER_TYPE[product.offerType ?? ''] ?? 'm-equiper'

export const groupProductsByEntry = <T extends Pick<ShopProduct, 'offerType'>>(
  products: T[]
): Array<{ entry: ShopEntry; products: T[] }> =>
  SHOP_ENTRIES.map((entry) => ({
    entry,
    products: products.filter((product) => getShopEntryId(product) === entry.id),
  })).filter((group) => group.products.length > 0)
