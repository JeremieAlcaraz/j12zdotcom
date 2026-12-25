import { COACHING_PACK_PRICE } from './pages/coaching-notion.page'
import { formationNotionConfig } from './pages/formation-notion.page'
import { FREE_TICKET } from './freeTicket'
import { formatOfferPrice } from '../model/price'
import type { ShopProduct } from '../model/types'

export const DISCOVERY_CALL_URL = 'https://cal.com/jeremiealcaraz/rdv-decouverte'

type LandingProduct = Pick<ShopProduct, 'slug' | 'title' | 'priceValue' | 'priceType' | 'currency'>

export type LearnRow = { id: string; href: string; name: string; detail: string; price: string }

export type ShopNeed = {
  id: string
  phrase: string
  offer: string
  href: string
  /** Suit le nom de l'offre et deux-points : commence en minuscule. */
  description: string
  price: string
  /** Remplace l'appel découverte quand l'offre s'obtient directement. */
  cta?: { label: string; href: string }
  /** Étape suivante, affichée en second. */
  next?: { label: string; href: string }
}

const capitalize = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)

/**
 * Noms et tarifs viennent des offres publiées. Une offre absente disparaît de la page
 * au lieu de mener à une redirection ; shopOffers.test.mjs vérifie qu'aucune n'est oubliée.
 */
export const buildShopLanding = (products: LandingProduct[]) => {
  const offer = (slug: string) => {
    const product = products.find((candidate) => candidate.slug === slug)
    if (!product) return null
    const { title, priceValue, currency, priceType } = product
    return {
      title,
      href: `/shop/${slug}`,
      amount: formatOfferPrice(priceValue, currency),
      price: formatOfferPrice(priceValue, currency, priceType, 'dès'),
    }
  }

  const coaching = offer('coaching-notion')
  const formation = offer('formation-notion')
  const communication = offer('formation-communication-ia')
  const integration = offer('integration-notion')
  const ticket = offer('ticket-violet')

  const learnRows: LearnRow[] = [
    coaching && {
      id: 'coaching-session',
      href: coaching.href,
      name: 'Coaching, 1 session',
      detail: '1 h pour débloquer un point précis',
      price: coaching.amount,
    },
    coaching && {
      id: 'coaching-carnet',
      href: coaching.href,
      name: 'Coaching, 5 sessions',
      detail: 'À ton rythme, valable 3 mois',
      price: COACHING_PACK_PRICE,
    },
    formation && {
      id: 'formation-notion',
      href: formation.href,
      name: formation.title,
      detail: '7 h, le programme complet',
      price: formation.price,
    },
    communication && {
      id: 'communication-ia',
      href: communication.href,
      name: communication.title,
      detail: '3 mois, pour les petites équipes',
      price: communication.price,
    },
  ].filter((row) => row !== null)

  const need = (
    id: string,
    phrase: string,
    source: ReturnType<typeof offer>,
    description: string
  ): ShopNeed | null =>
    source && { id, phrase, offer: source.title, href: source.href, description, price: capitalize(source.price) }

  const needs: ShopNeed[] = [
    need(
      'point-precis',
      'Je suis bloqué sur un point précis',
      coaching,
      'une heure en tête à tête, directement dans ton espace.'
    ),
    need(
      'tout-construire',
      'Je veux apprendre à tout construire',
      formation,
      'un programme de 7 h pour bâtir ton espace, sur tes vrais sujets.'
    ),
    need(
      'deleguer',
      'J’aimerais que tu le fasses pour moi',
      integration,
      'ton espace installé, relié à tes outils et prêt à l’emploi. 30 jours de suivi inclus.'
    ),
    need(
      'ia-au-quotidien',
      'On veut utiliser l’IA au quotidien',
      communication,
      'un parcours de 3 mois pour intégrer l’IA à tes tâches, sans perdre la main.'
    ),
    {
      id: 'essayer',
      phrase: 'Je veux juste essayer un atelier',
      offer: FREE_TICKET.name,
      href: FREE_TICKET.href,
      description: 'ta place gratuite pour un événement en ligne. Tu en reçois un chaque mois avec ton compte.',
      price: FREE_TICKET.price,
      cta: { label: FREE_TICKET.cta, href: FREE_TICKET.href },
      next: ticket ? { label: `Et pour venir plus souvent, le Ticket Violet (${ticket.price})`, href: ticket.href } : undefined,
    },
  ].filter((item) => item !== null)

  return {
    learnRows,
    learnTeaser: coaching ? capitalize(coaching.price) : 'Coaching et formations',
    integration,
    ticket,
    needs,
  }
}

/** Extraits à afficher sur /accompagnement. Le texte complet, le rôle et la photo restent ceux de la page Formation Notion. */
const TESTIMONIAL_EXCERPTS: Record<string, string> = {
  'Delphine D.': 'Il est super patient, il explique clairement, et surtout, il s’adapte à moi et à mes besoins.',
  'Laura H.': 'Jérémie m’a permis de structurer ma productivité avec Notion.',
  'Carine T.': 'Je ne peux que le recommander pour sa douceur, sa pédagogie, sa patience.',
}

export const getLandingTestimonials = () => {
  const section = formationNotionConfig.sections.find((candidate) => candidate.type === 'testimonials')
  const items = section?.type === 'testimonials' ? (section.content.items ?? []) : []

  return items.flatMap(({ quote, author, role, photo }) => {
    const excerpt = TESTIMONIAL_EXCERPTS[author]
    const start = excerpt ? quote.indexOf(excerpt) : -1
    if (!excerpt || start === -1) return []
    const before = start > 0 ? '[…]\u00a0' : ''
    const after = start + excerpt.length < quote.length ? '\u00a0[…]' : ''
    return [{ author, role, photo, quote: `${before}${excerpt}${after}` }]
  })
}
