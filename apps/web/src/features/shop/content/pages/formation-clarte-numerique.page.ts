import type { ProductPageConfig } from '../productPageConfig'

export const formationClarteNumeriqueConfig: ProductPageConfig = {
  pageId: 'formation-clarte-numerique-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · Clarté numérique',
        title: 'Retrouve un environnement numérique clair, léger et durable.',
        subtitle:
          'Une formation concrète pour trier tes outils, structurer tes usages et installer des rituels simples qui tiennent dans le temps.',
        microCopy: 'Pour indépendants et petites équipes qui veulent moins de friction et plus de lisibilité.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation-clarte-numerique.hero.main',
        alt: 'Illustration clarté numérique',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Tu jongles entre trop d’outils et tu perds du temps à te réorganiser.',
          'Ton espace numérique est encombré et difficile à maintenir.',
          'Tu veux une méthode simple pour garder une organisation stable.',
          'Tu cherches une approche pragmatique, sans injonctions ni complexité.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Outils accumulés et redondants', after: 'Stack réduite et cohérente' },
          { before: 'Organisation fragile', after: 'Rituels simples qui tiennent' },
          { before: 'Charge mentale numérique', after: 'Clarté et continuité dans le travail' },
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
            title: 'Module 1 — Cartographier',
            description: 'Faire l’état des lieux de tes outils, flux et points de friction réels.',
          },
          {
            title: 'Module 2 — Alléger',
            description: 'Trier, fusionner, supprimer ce qui n’apporte pas de valeur.',
          },
          {
            title: 'Module 3 — Structurer',
            description: 'Mettre en place une architecture simple pour tes espaces de travail.',
          },
          {
            title: 'Module 4 — Stabiliser',
            description: 'Installer des routines légères pour garder la clarté dans la durée.',
          },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils ont retrouvé de la clarté dans leurs usages',
        source: {
          mode: 'autoByProduct',
          limit: 12,
          fallbackToOfferType: true,
        },
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Réserve un créneau pour poser un cadre clair',
        description:
          'Choisis un créneau directement dans mon agenda Cal.com. En 20 minutes, on valide si cette formation correspond à ton contexte.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'Objectif : vérifier si la formation est le bon format pour toi',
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
            id: 'je-dois-changer-tous-mes-outils',
            question: 'Je dois changer tous mes outils ?',
            answer: 'Non. L’objectif est de simplifier, pas de repartir de zéro. On garde ce qui fonctionne.',
          },
          {
            id: 'faut-il-un-niveau-technique',
            question: 'Faut-il un niveau technique ?',
            answer: 'Non. La formation est conçue pour rester accessible et orientée usages concrets.',
          },
          {
            id: 'combien-de-temps-faut-il-prevoir',
            question: 'Combien de temps faut-il prévoir ?',
            answer: 'Environ 2 à 3 heures par semaine pour appliquer progressivement la méthode.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux un numérique plus clair et plus respirable ?',
        description: 'Réserve un appel découverte et repars avec une direction concrète.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
  ],
}
