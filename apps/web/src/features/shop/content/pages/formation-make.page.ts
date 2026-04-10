import type { ProductPageConfig } from '../productPageConfig'

export const formationMakeConfig: ProductPageConfig = {
  pageId: 'formation-make-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · Make',
        title: 'Construis des scénarios Make robustes sans te noyer dans la complexité.',
        subtitle:
          'Une formation guidée pour modéliser tes process, orchestrer tes modules et fiabiliser tes automatisations au quotidien.',
        microCopy: 'Pour indépendants et équipes qui veulent des automatisations fiables et maintenables.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation-make.hero.main',
        alt: 'Illustration formation Make',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Tu as commencé sur Make mais tes scénarios restent fragiles.',
          'Tu veux structurer des automatisations utiles, pas des démos jetables.',
          'Tu veux mieux gérer les erreurs et éviter les flux qui cassent en silence.',
          'Tu cherches une méthode claire pour passer de l’idée au scénario en production.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Scénarios bricolés', after: 'Workflows structurés et testés' },
          { before: 'Erreurs difficiles à diagnostiquer', after: 'Gestion d’erreurs claire et anticipée' },
          { before: 'Maintenance coûteuse', after: 'Automatisations maintenables dans la durée' },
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
            title: 'Module 1 — Modéliser',
            description: 'Transformer un besoin métier en flux clair avant de construire dans Make.',
          },
          {
            title: 'Module 2 — Construire',
            description: 'Assembler les bons modules et structurer les branches proprement.',
          },
          {
            title: 'Module 3 — Fiabiliser',
            description: 'Gérer les erreurs, relances et cas limites sans alourdir le scénario.',
          },
          {
            title: 'Module 4 — Maintenir',
            description: 'Documenter, monitorer et faire évoluer tes automatisations sereinement.',
          },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils ont fiabilisé leurs automatisations',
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
        title: 'Réserve un créneau pour cadrer ton besoin Make',
        description:
          'Choisis un créneau directement dans mon agenda Cal.com. En 20 minutes, on valide si cette formation est adaptée à ton niveau et à tes objectifs.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'On clarifie ton cas d’usage principal sur Make',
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
            q: 'Faut-il déjà connaître Make ?',
            a: 'Un premier contact aide, mais la progression est pensée pour consolider les bases puis monter en fiabilité.',
          },
          {
            q: 'On travaille sur des cas réels ?',
            a: 'Oui. On part de tes process concrets pour produire des scénarios utiles dès la formation.',
          },
          {
            q: 'Est-ce que ça couvre la maintenance ?',
            a: 'Oui, c’est un axe central : monitoring, documentation et évolutions sans casser les flux.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux des scénarios Make fiables et durables ?',
        description: 'Réserve un appel découverte et repars avec un plan d’action concret.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
  ],
}
