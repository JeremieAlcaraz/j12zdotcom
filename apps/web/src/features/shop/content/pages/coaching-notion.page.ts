import type { ProductPageConfig } from '../productPageConfig'

/** Le carnet n'a pas de fiche à lui : son tarif public est défini ici, et relu par /shop. */
export const COACHING_PACK_PRICE = '420\u00a0€'

export const coachingNotionConfig: ProductPageConfig = {
  pageId: 'coaching-notion-v1',
  offerType: 'coaching',
  layout: 'editorial',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Coaching Notion individuel',
        title: 'Coaching Notion : avance sur ton espace, à ton rythme.',
        subtitle: 'Des sessions individuelles pour débloquer un point précis ou construire ton espace pas à pas, sur tes vrais sujets.',
        microCopy: `1 session à 100\u00a0€ · carnet de 5 sessions à ${COACHING_PACK_PRICE}`,
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir les deux formules', action: 'anchor', target: 'pricing_single' },
      },
      media: {
        assetKey: 'coaching-notion.hero',
        src: '/covers/shop/soft-offers/formation-notion-hero-light.webp',
        alt: 'Jérémie Alcaraz dans un bureau clair et calme.',
        placeholder: false,
      },
    },
    {
      id: 'pricing_single',
      type: 'bulletList',
      content: {
        title: 'Une session, pour débloquer un point précis',
        display: 'pricing',
        priceEyebrow: '1 session',
        priceLabel: '100\u00a0€',
        priceSubtext: '1 h en individuel',
        ctaInline: { label: 'Payer 1 session', action: 'url', href: 'https://buy.stripe.com/bJeaEP1L569m9wFgsb7ok0a' },
        items: [
          'Tu viens avec une question ou un blocage.',
          'On travaille directement dans ton espace Notion.',
          'On fixe la date ensemble après le paiement.',
        ],
      },
    },
    {
      id: 'pricing_pack',
      type: 'bulletList',
      content: {
        title: 'Un carnet de 5 sessions, pour avancer dans la durée',
        display: 'pricing',
        priceEyebrow: 'Carnet de 5 sessions',
        priceLabel: COACHING_PACK_PRICE,
        priceSubtext: 'soit 84\u00a0€ la session',
        ctaInline: { label: 'Réserver un appel découverte', action: 'booking' },
        items: [
          'Le carnet est valable 3 mois.',
          'Tu places tes sessions à ton rythme.',
          'Entre les sessions, tu peux poser des questions courtes par email.',
          'Je te réponds sous 2 jours ouvrés.',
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
            id: 'coaching-session-ou-carnet',
            question: 'Une session ou un carnet : que choisir ?',
            answer:
              'Une session suffit souvent pour un point précis. Le carnet convient mieux si tu veux construire ou revoir ton espace petit à petit. L’appel découverte aide à choisir.',
          },
          {
            id: 'coaching-ou-formation',
            question: 'Quelle différence avec la formation Notion ?',
            answer:
              'Le coaching part de tes questions du moment. La formation suit un programme complet de 7 h, à partir de 1\u00a0000\u00a0€.',
          },
          {
            id: 'coaching-debutant',
            question: 'Faut-il déjà connaître Notion ?',
            answer: 'Non. On part de là où tu en es.',
          },
          {
            id: 'coaching-validite',
            question: 'Combien de temps ai-je pour utiliser mon carnet ?',
            answer: 'Tu as 3 mois pour utiliser tes 5 sessions.',
          },
        ],
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'On fait le point avant de commencer ?',
        description: 'Choisis un créneau. En 20 minutes, on regarde où tu en es et quelle formule te convient.',
        bullets: [
          'Un appel de 20 min, sans engagement',
          'Tes questions et tes blocages du moment',
          'Une recommandation claire pour la suite',
        ],
        calLink: 'jeremiealcaraz/rdv-decouverte',
        calNamespace: 'rdv-decouverte',
        ctaFallback: { label: 'Ouvrir l’agenda dans un nouvel onglet', action: 'url', href: 'https://cal.com/jeremiealcaraz/rdv-decouverte' },
      },
    },
  ],
}
