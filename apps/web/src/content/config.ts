import { articleCollection } from './collections/articles'
import { offerCollection } from './collections/offers'
import { eventsCollection } from './collections/events'
import { pagesCollection } from './collections/pages'
import { aboutCollection } from './collections/about'
import { nowCollection } from './collections/now'

export const collections = {
  // Contenu éditorial
  articles: articleCollection,
  offers: offerCollection,
  events: eventsCollection,
  // Pages statiques
  pages: pagesCollection,
  // Collections spécifiques (schémas trop riches pour pages générique)
  about: aboutCollection,
  now: nowCollection,
  // til: tilCollection, — désactivé temporairement (voir collections/til.ts quand réactivé)
}
