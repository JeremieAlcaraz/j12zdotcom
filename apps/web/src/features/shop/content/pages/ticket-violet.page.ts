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
        subtitle: 'Le Ticket Violet est le ticket payant pour réserver ta place immédiatement. 1 ticket = 1 inscription.',
        microCopy: 'Prix affiché sur cette page = prix checkout Stripe (source DB canonique).',
        ctaPrimary: { label: 'Acheter un Ticket Violet — 25€', action: 'checkout' },
        ctaSecondary: {
          label: 'Acheter avec 100 Love Coins',
          action: 'redeemCoins',
          helper: '100 Love Coins = 1 Ticket Violet. Le bouton est actif si ton solde est suffisant.',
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
          'Love Coins : 100 coins = 1 Ticket Violet (échange depuis ton wallet).',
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
