import { FREE_TICKET } from '../content/freeTicket'
import { formatOfferPrice } from '../model/price'
import type { ShopProduct } from '../model/types'

/** Rayons de la boutique (/shop), dans l'ordre d'affichage. Un rayon sans offre ne s'affiche pas. */
export const CATALOGUE_SHELVES = [
  { id: 'templates', label: 'Templates', single: 'Template', offerTypes: ['templates-notion'] },
  { id: 'outils', label: 'Outils', single: 'Outil', offerTypes: ['prompts', 'musiques', 'divers'] },
  { id: 'formations', label: 'Formations et coaching', single: 'Formation', offerTypes: ['formation', 'coaching'] },
  { id: 'services', label: 'Services', single: 'Service', offerTypes: ['integration'] },
  { id: 'evenements', label: 'Événements', single: 'Événement', offerTypes: ['ticket', 'ateliers'] },
] as const

export type ShelfId = (typeof CATALOGUE_SHELVES)[number]['id']

export type CatalogueItem = {
  slug: string
  href: string
  name: string
  pitch: string
  price: string
  kind: string
  shelf: ShelfId
  isTest: boolean
  /** Texte normalisé dans lequel la recherche travaille. */
  search: string
}

const PITCHES: Record<string, string> = {
  'coaching-notion': 'Une heure en tête à tête, directement dans ton espace.',
  'formation-notion': 'Un programme de 7 h pour bâtir ton espace, sur tes vrais sujets.',
  'formation-communication-ia': 'Trois mois pour intégrer l’IA au quotidien de ton équipe.',
  'integration-notion': 'Ton espace installé, relié à tes outils et prêt à l’emploi.',
  'ticket-violet': 'Ta place pour un événement en ligne, valable jusqu’à ce que tu l’utilises.',
}

export const normalizeSearch = (value: string): string =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

const FREE_TICKET_PITCH = 'Ta place gratuite pour un événement en ligne, chaque mois avec ton compte.'

const FREE_TICKET_ITEM: CatalogueItem = {
  slug: FREE_TICKET.slug,
  href: FREE_TICKET.href,
  name: FREE_TICKET.name,
  pitch: FREE_TICKET_PITCH,
  price: FREE_TICKET.price,
  kind: 'Événement',
  shelf: 'evenements',
  isTest: false,
  search: normalizeSearch(`${FREE_TICKET.name} Événements ${FREE_TICKET_PITCH} essai essayer découvrir`),
}

/** Offres publiées, précédées du Ticket Rose dans le rayon Événements. */
export const buildCatalogue = (products: ShopProduct[]): CatalogueItem[] =>
  CATALOGUE_SHELVES.flatMap((shelf) => [
    ...(shelf.id === FREE_TICKET_ITEM.shelf ? [FREE_TICKET_ITEM] : []),
    ...products
      .filter((product) => (shelf.offerTypes as readonly string[]).includes(product.offerType ?? ''))
      .map((product) => {
        const kind = product.offerType === 'coaching' ? 'Coaching' : shelf.single
        const pitch = PITCHES[product.slug] ?? product.subtitle
        return {
          slug: product.slug,
          href: `/shop/${product.slug}`,
          name: product.title,
          pitch,
          price: formatOfferPrice(product.priceValue, product.currency, product.priceType, 'Dès'),
          kind,
          shelf: shelf.id,
          isTest: Boolean(product.test),
          search: normalizeSearch(
            [product.title, kind, shelf.label, pitch, product.description, ...product.categories].join(' ')
          ),
        }
      }),
  ])

export const listShelves = (items: CatalogueItem[]) =>
  CATALOGUE_SHELVES.filter((shelf) => items.some((item) => item.shelf === shelf.id))

/** Chaque mot cherché doit être présent, sans tenir compte des accents ni des majuscules. */
export const matchesCatalogue = (
  item: Pick<CatalogueItem, 'search'> & { shelf: string },
  { shelf, query }: { shelf: string; query: string }
): boolean =>
  (!shelf || item.shelf === shelf) &&
  normalizeSearch(query)
    .split(' ')
    .every((word) => item.search.includes(word))

export const catalogueHref = ({ shelf, query }: { shelf?: string; query?: string } = {}): string => {
  const params = new URLSearchParams()
  if (shelf) params.set('rayon', shelf)
  if (query?.trim()) params.set('q', query.trim())
  const search = params.toString()
  return `/shop${search ? `?${search}` : ''}`
}

export const resultLabel = (count: number): string =>
  count === 0 ? 'Aucun résultat' : count === 1 ? '1 résultat' : `${count} résultats`

/** Pour finir une fiche : une autre offre du même rayon, puis de l'aide pour avancer. */
export const relatedItems = (items: CatalogueItem[], slug: string): CatalogueItem[] => {
  const current = items.find((item) => item.slug === slug)
  const others = items.filter((item) => item.slug !== slug)
  const picks = [
    others.find((item) => item.shelf === current?.shelf),
    others.find((item) => item.slug === 'coaching-notion'),
    others.find((item) => item.slug === 'integration-notion'),
    ...others,
  ]
  return [...new Set(picks)].filter((item) => item !== undefined).slice(0, 3)
}
