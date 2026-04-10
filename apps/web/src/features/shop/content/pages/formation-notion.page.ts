import type { ProductPageConfig } from '../productPageConfig'

export const formationNotionConfig: ProductPageConfig = {
  pageId: 'formation-notion-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · Notion',
        title: 'Construis un espace Notion simple, fiable et vraiment utile.',
        subtitle:
          'Une formation pratique pour structurer tes bases, créer des vues claires et installer des automatismes légers sans sur-ingénierie.',
        microCopy: 'Pour indépendants et petites équipes qui veulent un système Notion durable.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation-notion.hero.main',
        alt: 'Illustration formation Notion',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Ton workspace Notion devient confus au fil des pages et des bases.',
          'Tu veux structurer un système lisible sans multiplier les templates inutiles.',
          'Tu veux des vues utiles pour piloter ton activité au quotidien.',
          'Tu cherches une méthode simple qui reste maintenable dans le temps.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Workspace confus', after: 'Architecture claire et navigable' },
          { before: 'Bases peu fiables', after: 'Système cohérent avec règles simples' },
          { before: 'Suivi manuel lourd', after: 'Automatismes légers et utiles' },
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
            title: 'Module 1 — Structurer',
            description: 'Définir une architecture Notion claire adaptée à ton usage réel.',
          },
          {
            title: 'Module 2 — Modéliser',
            description: 'Concevoir des bases simples et évolutives sans complexité inutile.',
          },
          {
            title: 'Module 3 — Exploiter',
            description: 'Créer des vues pertinentes pour piloter projets, contenus ou opérations.',
          },
          {
            title: 'Module 4 — Automatiser léger',
            description: 'Ajouter les bons automatismes pour gagner du temps sans alourdir le système.',
          },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils ont simplifié et fiabilisé leur Notion',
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
        title: 'Réserve un créneau pour cadrer ton besoin Notion',
        description:
          'Choisis un créneau directement dans mon agenda Cal.com. En 20 minutes, on valide si cette formation correspond à ton contexte.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'On clarifie ton système actuel et tes priorités',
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
            q: 'Faut-il déjà bien connaître Notion ?',
            a: 'Non. La formation s’adapte à ton niveau pour construire des bases solides progressivement.',
          },
          {
            q: 'Peut-on partir de mon workspace actuel ?',
            a: 'Oui, c’est même recommandé pour travailler sur un système utile dès maintenant.',
          },
          {
            q: 'Le but est-il de tout automatiser ?',
            a: 'Non. L’approche est “moins mais mieux” : seulement les automatismes qui créent une vraie valeur.',
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux un Notion simple, clair et durable ?',
        description: 'Réserve un appel découverte et clarifions le meilleur format pour toi.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
  ],
}
