import { formatOfferPrice } from '../model/price'

/**
 * Ticket Rose : offert à la création du compte puis renouvelé chaque mois, sans cumul.
 * Il n'est pas vendu, donc pas d'offre publiée ni de fiche /shop : on l'obtient en créant son compte.
 * Règles : packages/domain/src/gamification/gamification.rules.ts et ticket-wallet.repo.ts.
 */
export const FREE_TICKET = {
  slug: 'ticket-rose',
  name: 'Ticket Rose',
  image: '/ticket-free.svg',
  href: '/auth/signup?redirect=%2Fevents',
  price: formatOfferPrice(0, '€'),
  cta: 'Recevoir mon Ticket Rose',
}
