import type { ProductPageConfig } from '../productPageConfig'

export const ticketVioletConfig: ProductPageConfig = {
  pageId: 'ticket-violet-v1',
  offerType: 'ticket',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Evenements · Participation',
        title: 'Ticket Violet : participe a l evenement de ton choix, quand tu veux.',
        subtitle:
          'Le Ticket Violet est le ticket payant pour reserver ta place immediatement. 1 ticket = 1 inscription.',
        microCopy: 'Prix affiche sur cette page = prix checkout Stripe (source DB canonique).',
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
        title: 'A quoi sert un Ticket Violet ?',
        items: [
          '1 Ticket Violet = 1 inscription a un evenement en ligne.',
          'Le ticket est consomme au moment de ton inscription.',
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
          'Love Coins : 100 coins = 1 Ticket Violet (echange depuis ton wallet).',
        ],
      },
    },
    {
      id: 'validite',
      type: 'bulletList',
      content: {
        title: 'Validite et regles',
        items: [
          'Le Ticket Violet ne perime pas tant qu il n est pas utilise.',
          'Pas de remboursement automatique en cas d annulation.',
          'Le debit est applique uniquement lors du join.',
        ],
      },
    },
    {
      id: 'faq_main',
      type: 'faq',
      content: {
        title: 'Questions frequentes',
        items: [
          {
            q: 'Pourquoi 2 tickets (Rose et Violet) ? ',
            a: 'Le Rose couvre la gratuite mensuelle. Le Violet permet de participer immediatement, sans attendre le prochain cycle gratuit.',
          },
          {
            q: 'Quand le ticket est-il consomme ?',
            a: 'Au moment ou tu confirmes ton inscription a un evenement.',
          },
          {
            q: 'Puis-je acheter plusieurs Tickets Violets ?',
            a: 'Oui. Les tickets payants sont cumulables dans ton wallet.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Prete a reserver ta prochaine place ?',
        description: 'Ton Ticket Violet est credite dans ton wallet apres paiement confirme.',
        ctaPrimary: { label: 'Passer au checkout securise', action: 'checkout' },
      },
    },
  ],
}
