import type { LandingImage } from './shopLandingImages'

/** Textes et images de /shop/ticket-violet. Le prix vient de l'offre publiée. */
export const TICKET_VIOLET_IMAGES: Record<'hero' | 'rose' | 'violet' | 'call', LandingImage> = {
  hero: {
    src: '/covers/shop/soft-offers/ticket-violet-jeremie.svg',
    alt: 'Jérémie te tend deux Tickets Violets',
    width: 520,
    height: 440,
  },
  rose: { src: '/ticket-free.svg', alt: 'Ticket Rose', width: 300, height: 170 },
  violet: { src: '/ticket-paid.svg', alt: 'Ticket Violet', width: 300, height: 170 },
  call: {
    src: '/todoux-with-paid-ticket-eyes-stars-no-bg.webp',
    alt: 'To-Doux brandit un Ticket Violet, des étoiles dans les yeux',
    width: 1254,
    height: 1254,
  },
}

export type TicketCard = { id: string; tone: string; title: string; text: string }

export const TICKET_VIOLET_CARDS: TicketCard[] = [
  {
    id: 'reception',
    tone: 'blue',
    title: 'Tu le reçois tout de suite',
    text: 'Dès que ton paiement est confirmé, ton Ticket Violet arrive dans ton espace, avec tes autres tickets.',
  },
  {
    id: 'utilisation',
    tone: 'pale',
    title: 'Tu l’utilises quand tu veux',
    text: 'Il part seulement quand tu confirmes ton inscription à un atelier en ligne. 1 ticket, 1 inscription.',
  },
  {
    id: 'validite',
    tone: 'sun',
    title: 'Il t’attend sagement',
    text: 'Il ne périme pas. Et si tu te désinscris au moins 24 h avant l’atelier, il revient dans ton espace.',
  },
]

export const TICKET_VIOLET_QUESTIONS = [
  {
    question: 'Pourquoi un ticket Rose et un ticket Violet ?',
    answer:
      'Le Rose t’offre une place chaque mois. Le Violet te permet de venir tout de suite, sans attendre ton prochain Ticket Rose.',
  },
  {
    question: 'Je peux acheter plusieurs Tickets Violets ?',
    answer: 'Oui. Ils s’ajoutent dans ton espace et restent valables tant que tu ne les utilises pas.',
  },
  {
    question: 'Je peux payer avec mes Love Coins ?',
    answer: 'Oui, si tu en as assez. Le bouton s’active quand ton solde le permet.',
  },
]
