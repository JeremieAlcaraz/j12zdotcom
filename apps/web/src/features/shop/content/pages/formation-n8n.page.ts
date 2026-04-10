import type { ProductPageConfig } from '../productPageConfig'

export const formationN8nConfig: ProductPageConfig = {
  pageId: 'formation-n8n-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · n8n',
        title: 'Automatise tes process avec n8n de manière fiable et évolutive.',
        subtitle:
          'Une formation orientée pratique pour construire des workflows n8n robustes, gérer les erreurs et connecter tes outils avec méthode.',
        microCopy: 'Pour indépendants et équipes qui veulent une base solide sur n8n.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation-n8n.hero.main',
        alt: 'Illustration formation n8n',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Tu veux connecter plusieurs outils sans dépendre d’automatisations fragiles.',
          'Tu as besoin de workflows n8n compréhensibles et maintenables.',
          'Tu veux mieux gérer les erreurs, relances et exécutions en échec.',
          'Tu cherches un cadre concret pour passer en production sereinement.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Workflows opaques', after: 'Flux n8n lisibles et structurés' },
          { before: 'Incidents récurrents', after: 'Gestion des erreurs anticipée' },
          { before: 'Dépendance à des hacks', after: 'Automatisations robustes et documentées' },
        ],
      },
    },
    {
      id: 'programme_modules',
      type: 'modules',
      content: {
        title: 'Le programme en 4 modules',
        items: [
          {
            title: 'Module 1 — Concevoir',
            description: 'Définir une architecture de workflow claire avant l’implémentation.',
          },
          {
            title: 'Module 2 — Implémenter',
            description: 'Construire des flux n8n robustes avec des nœuds bien organisés.',
          },
          {
            title: 'Module 3 — Sécuriser',
            description: 'Gérer credentials, erreurs, retries et cas limites.',
          },
          {
            title: 'Module 4 — Exploiter',
            description: 'Monitorer, documenter et faire évoluer tes workflows.',
          },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils ont déployé des workflows n8n fiables',
        source: {
          mode: 'autoByProduct',
          limit: 6,
          fallbackToOfferType: true,
        },
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Réserve un créneau pour cadrer ton projet n8n',
        description:
          'Choisis un créneau directement dans mon agenda Cal.com. En 20 minutes, on valide si la formation n8n est le bon format pour ton besoin.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'On clarifie ton niveau et ton objectif n8n',
          'Tu repars avec une recommandation claire',
        ],
        calLink: 'jeremiealcaraz/rdv-decouverte',
        calNamespace: 'rdv-decouverte',
        ctaFallback: { label: 'Ouvrir l’agenda dans un nouvel onglet', action: 'url', href: 'https://cal.com/jeremiealcaraz/rdv-decouverte' },
      },
    },
    {
      id: 'faq_main',
      type: 'faq',
      content: {
        title: 'Questions fréquentes',
        items: [
          {
            q: 'Faut-il auto-héberger n8n ?',
            a: 'Pas forcément. On choisit l’option la plus adaptée à ton contexte (cloud ou self-hosted).',
          },
          {
            q: 'La formation couvre la gestion des erreurs ?',
            a: 'Oui. C’est un pilier de la formation pour éviter les workflows fragiles.',
          },
          {
            q: 'Je peux venir avec mes cas d’usage ?',
            a: 'Oui. On part de tes besoins concrets pour produire des workflows réellement utiles.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux des automatisations n8n solides et maintenables ?',
        description: 'Réserve un appel découverte et clarifions le meilleur chemin pour toi.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
  ],
}
