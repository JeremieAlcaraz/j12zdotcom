import type { ProductPageConfig } from '../productPageConfig'

export const formationAutomationDouceConfig: ProductPageConfig = {
  pageId: 'formation-automatisation-douce-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation · Automatisation',
        title: 'Automatise ce qui te freine — sans te perdre dans la technique.',
        subtitle:
          'Une formation pas-à-pas pour connecter tes outils, construire des flux fiables et récupérer du temps — sans complexité inutile.',
        microCopy: 'Pour indépendants et petites équipes qui veulent que ça tourne, même quand ils ne sont pas là.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir le programme', action: 'anchor', target: 'programme_modules' },
      },
      media: {
        assetKey: 'formation.hero.main',
        alt: 'Illustration automatisation douce',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Cette formation est faite pour toi si :',
        items: [
          'Tu passes des heures sur des tâches répétitives que tu pourrais déléguer à un système.',
          'Tu veux connecter tes outils mais tu ne sais pas par où commencer.',
          "Tu as testé Zapier ou Make mais tu t'es retrouvé bloqué en route.",
          'Tu cherches une méthode progressive, pas une formation ultra-technique.',
          "Tu veux que ton système tienne dans le temps, pas juste la première semaine.",
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Tâches manuelles répétitives', after: 'Flux automatiques fiables' },
          { before: 'Outils déconnectés', after: 'Système intégré qui tourne seul' },
          { before: 'Temps perdu en suivi', after: 'Énergie libérée pour l\'essentiel' },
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
            description: 'Identifier tes flux existants et cibler les automatisations à fort impact. On part de ce que tu fais déjà.',
          },
          {
            title: 'Module 2 — Choisir',
            description: 'Sélectionner les bons outils selon ton contexte : Zapier, Make, n8n. Critères clairs, décision rapide.',
          },
          {
            title: 'Module 3 — Construire',
            description: 'Créer tes premiers flux de A à Z avec une méthode de test fiable. Tu repars avec des automatisations qui fonctionnent.',
          },
          {
            title: 'Module 4 — Stabiliser',
            description: 'Monitoring léger, maintenance simple et évolution de ton système. Pour que ça tienne dans le temps.',
          },
        ],
        ctaInline: { label: 'Je veux ce programme', action: 'booking' },
      },
    },
    {
      id: 'method_pedagogique',
      type: 'bulletList',
      content: {
        title: 'Comment ça se passe',
        items: [
          'Exercices directement sur tes outils et cas réels — pas sur des exemples génériques.',
          'Chaque flux construit pendant la formation est prêt à être utilisé immédiatement.',
          'Templates de départ pour aller vite sans repartir de zéro.',
          'Approche "moins mais mieux" : on automatise ce qui compte vraiment, pas tout ce qui est possible.',
        ],
      },
    },
    {
      id: 'proofs',
      type: 'bulletList',
      content: {
        title: 'Pourquoi ça marche',
        items: [
          'Méthode testée avec des indépendants et freelances en activité réelle.',
          'Heures économisées mesurables dès les premières semaines.',
          'Zéro jargon technique inutile : on se concentre sur les résultats concrets.',
        ],
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils sont passés à l’action (sans complexité)',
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
        title: 'Réserve un créneau pour clarifier ton plan d’action',
        description:
          'Choisis un créneau directement dans mon agenda Cal.com. En 20 minutes, on valide si cette formation est le bon format pour ta situation.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'Objectif : savoir si la formation est adaptée à ton contexte',
          'Tu repars avec une recommandation claire (formation, coaching ou autre)',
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
            q: 'Faut-il savoir coder ?',
            a: 'Non. Tous les outils utilisés dans la formation sont no-code ou low-code. Aucune compétence technique préalable requise.',
          },
          {
            q: "Quel outil d'automatisation utilise-t-on ?",
            a: "Ça dépend de ton contexte. On t'aide à choisir le bon outil dès le module 2 — Zapier, Make ou n8n selon ta situation.",
          },
          {
            q: 'Combien de temps faut-il prévoir ?',
            a: '2 à 3 heures par semaine. Les premiers résultats sont visibles dès la fin du module 1.',
          },
          {
            q: 'Formation ou coaching : comment choisir ?',
            a: 'Formation si tu veux une méthode à appliquer en autonomie. Coaching si tu veux un accompagnement sur mesure sur tes enjeux spécifiques.',
          },
        ],
      },
    },
    {
      id: 'booking_block',
      type: 'booking',
      content: {
        title: 'On vérifie ensemble si la formation correspond à ta situation.',
        description: 'Appel découverte sans engagement. 20 minutes pour clarifier le bon format pour toi.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux récupérer du temps sans te perdre dans la technique ?',
        description: 'Réserve un appel découverte et repars avec une direction claire.',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
  ],
}
