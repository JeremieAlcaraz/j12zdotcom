import { FREE_TICKET } from '../freeTicket'
import type { ProductPageConfig } from '../productPageConfig'

export const ticketVioletConfig: ProductPageConfig = {
  pageId: 'ticket-violet-v1',
  offerType: 'ticket',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Événements · Participation',
        title: 'Ticket Violet : participe à l’événement de ton choix, quand tu veux.',
        subtitle:
          'Pour venir plus souvent, ou garder une place d’avance : ton Ticket Violet reste valable tant que tu ne l’utilises pas. 1 ticket = 1 inscription.',
        discover: {
          title: 'Tu veux d’abord découvrir ?',
          text: 'Le Ticket Rose est gratuit : il arrive avec ton compte et se renouvelle chaque mois, sans se cumuler.',
          cta: { label: FREE_TICKET.cta, action: 'url', href: FREE_TICKET.href },
        },
        microCopy: 'Prix affiché sur cette page = prix checkout Stripe (source DB canonique).',
        ctaPrimary: { label: 'Acheter un Ticket Violet — 25€', action: 'checkout' },
        ctaSecondary: {
          label: 'Acheter avec mes Love Coins',
          action: 'redeemCoins',
          helper: 'Le bouton est actif si ton solde respecte la règle actuelle.',
        },
      },
      media: {
        assetKey: 'ticket-violet.hero.main',
        alt: 'Illustration du Ticket Violet',
        src: '/ticket-paid.svg',
        placeholder: false,
      },
    },
    {
      id: 'usage',
      type: 'bulletList',
      content: {
        title: 'À quoi sert un Ticket Violet ?',
        items: [
          '1 Ticket Violet = 1 inscription à un événement en ligne.',
          'Le ticket est consommé au moment de ton inscription.',
          'Tu gardes ton solde de tickets visible dans ton wallet.',
        ],
      },
    },
    {
      id: 'acquisition',
      type: 'bulletList',
      content: {
        title: 'Ticket Rose (gratuit) vs Ticket Violet (payant)',
        items: [
          'Ticket Rose : 1 ticket gratuit mensuel (non cumulable).',
          'Ticket Violet : ticket payant, achetable en boutique.',
          'Love Coins : échange possible depuis ton wallet selon la règle actuelle.',
        ],
      },
    },
    {
      id: 'validite',
      type: 'bulletList',
      content: {
        title: 'Validité et règles',
        items: [
          'Le Ticket Violet ne périme pas tant qu’il n’est pas utilisé.',
          'Pas de remboursement automatique en cas d’annulation.',
          'Le débit est appliqué uniquement lors du join.',
        ],
      },
    },
    {
      id: 'faq_main',
      type: 'faq',
      content: {
        title: 'Questions fréquentes',
        items: [
          {
            id: 'pourquoi-2-tickets-rose-et-violet',
            question: 'Pourquoi 2 tickets (Rose et Violet) ?',
            answer: 'Le Rose couvre la gratuité mensuelle. Le Violet permet de participer immédiatement, sans attendre le prochain cycle gratuit.',
          },
          {
            id: 'quand-le-ticket-est-il-consomme',
            question: 'Quand le ticket est-il consommé ?',
            answer: 'Au moment où tu confirmes ton inscription à un événement.',
          },
          {
            id: 'puis-je-acheter-plusieurs-tickets-violets',
            question: 'Puis-je acheter plusieurs Tickets Violets ?',
            answer: 'Oui. Les tickets payants sont cumulables dans ton wallet.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Prête à réserver ta prochaine place ?',
        description: 'Ton Ticket Violet est crédité dans ton wallet après paiement confirmé.',
        ctaPrimary: { label: 'Passer au checkout sécurisé', action: 'checkout' },
      },
    },
  ],
}
