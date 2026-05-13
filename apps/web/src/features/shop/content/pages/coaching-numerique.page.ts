import type { ProductPageConfig } from '../productPageConfig'

export const coachingNumeriqueConfig: ProductPageConfig = {
  pageId: 'coaching-numerique-v1',
  offerType: 'coaching',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Coaching · Numérique',
        title: 'Trop d\'outils, trop de bruit — retrouve un environnement numérique qui te ressemble.',
        subtitle:
          'Un accompagnement personnalisé pour simplifier tes usages, clarifier tes priorités et retrouver un rythme serein avec le numérique.',
        microCopy: 'Pour indépendants et créateurs qui veulent reprendre le contrôle sans tout réinventer.',
        ctaPrimary: { label: 'Réserver une session diagnostic', action: 'booking' },
        ctaSecondary: { label: 'Voir la méthode', action: 'anchor', target: 'coaching_method' },
      },
      media: {
        assetKey: 'coaching-numerique.hero.main',
        alt: 'Illustration coaching numérique',
        placeholder: true,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Ce coaching est fait pour toi si :',
        items: [
          'Tu utilises trop d\'outils et tu ne sais plus lequel fait quoi.',
          'Tu passes du temps à gérer ton système plutôt qu\'à travailler dedans.',
          'Les notifications, les onglets, les apps s\'accumulent et tu perds le fil.',
          'Tu as déjà essayé de t\'organiser mais rien n\'a tenu dans le temps.',
          'Tu veux une organisation numérique simple, apaisante, qui te corresponde vraiment.',
        ],
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          { before: 'Surcharge d\'outils et de notifications', after: 'Environnement léger et maîtrisé' },
          { before: 'Outils éparpillés, usages flous', after: 'Système lisible centré sur l\'essentiel' },
          { before: 'Décisions floues, priorités mouvantes', after: 'Cap clair, énergie libérée' },
        ],
      },
    },
    {
      id: 'coaching_method',
      type: 'modules',
      content: {
        title: 'Ce qu\'on fait ensemble',
        items: [
          {
            title: 'Étape 1 — Diagnostic ciblé',
            description:
              'On fait le tour de tes outils, tes habitudes et tes points de friction réels. Pas de jugement — juste une lecture honnête de ce qui fonctionne et ce qui te coûte.',
          },
          {
            title: 'Étape 2 — Simplification et choix',
            description:
              'On décide ensemble ce qu\'on garde, ce qu\'on retire et ce qu\'on restructure. Chaque décision est ancrée dans ton contexte, pas dans une méthode toute faite.',
          },
          {
            title: 'Étape 3 — Mise en place et ancrage',
            description:
              'On installe les changements progressivement pour qu\'ils tiennent. Entre les sessions, un suivi léger pour garder l\'élan sans surcharge.',
          },
        ],
        ctaInline: { label: 'Réserver une session diagnostic', action: 'booking' },
      },
    },
    {
      id: 'short_term_outcomes',
      type: 'bulletList',
      content: {
        title: 'Ce que tu repars avec',
        items: [
          'Un inventaire clair de tes outils — ce qui reste, ce qui part.',
          'Un système numérique allégé, adapté à ton rythme de travail.',
          'Des décisions prises sur tes sujets bloquants.',
          'Des habitudes légères pour maintenir la clarté dans la durée.',
        ],
      },
    },
    {
      id: 'offer_format',
      type: 'modules',
      content: {
        title: 'Format et tarif',
        items: [
          {
            title: 'Session diagnostic (1h)',
            description: 'Point de départ : on cartographie ta situation et on définit les priorités. Peut suffire à débloquer l\'essentiel.',
          },
          {
            title: 'Pack accompagnement (3 sessions)',
            description: 'Pour aller plus loin : simplification, mise en place et ancrage dans la durée. Support asynchrone léger entre les sessions.',
          },
          {
            title: 'Tarif transparent',
            description: 'Communiqué clairement avant tout engagement. Pas de surprise, pas de vente forcée — on part de ce dont tu as besoin.',
          },
        ],
      },
    },
    {
      id: 'proofs',
      type: 'bulletList',
      content: {
        title: 'Pourquoi ça marche',
        items: [
          'Approche pragmatique : on vise des résultats observables, pas des bonnes intentions.',
          'Méthode adaptée à ton contexte réel — pas un framework générique appliqué à la lettre.',
          'Retours concrets : clarté retrouvée, charge mentale réduite, meilleure continuité dans l\'exécution.',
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
            id: 'c-est-quoi-exactement-le-coaching-numerique',
            question: 'C\'est quoi exactement le "coaching numérique" ?',
            answer: 'On travaille sur ton environnement numérique au sens large : outils, apps, organisation, habitudes. L\'objectif est de simplifier ce qui te complique la vie et de consolider ce qui te soutient.',
          },
          {
            id: 'formation-ou-coaching-lequel-me-faut-il',
            question: 'Formation ou coaching : lequel me faut-il ?',
            answer: 'La formation si tu veux apprendre une méthode applicable en autonomie. Le coaching si tu veux un regard externe sur ta situation spécifique et un accompagnement direct pour débloquer vite.',
          },
          {
            id: 'et-si-je-manque-deja-de-temps',
            question: 'Et si je manque déjà de temps ?',
            answer: 'C\'est souvent le signe qu\'une simplification s\'impose. On construit un cadre proportionné à ta réalité — l\'objectif est de te faire gagner du temps, pas d\'en ajouter.',
          },
          {
            id: 'une-seule-session-peut-elle-suffire',
            question: 'Une seule session peut-elle suffire ?',
            answer: 'Oui, selon ta situation. La session diagnostic peut déjà débloquer l\'essentiel. On fait le point ensemble et on décide de la suite sans engagement.',
          },
        ],
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Réserve une session diagnostic',
        description:
          'Choisis un créneau dans mon agenda Cal.com. En 20 minutes, on clarifie ta situation et on valide la meilleure suite.',
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'Diagnostic ciblé de ta situation actuelle',
          'Recommandation claire pour la suite',
        ],
        calLink: 'jeremiealcaraz/rdv-decouverte',
        calNamespace: 'rdv-decouverte',
        ctaFallback: { label: 'Ouvrir l’agenda dans un nouvel onglet', action: 'url', href: 'https://cal.com/jeremiealcaraz/rdv-decouverte' },
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Tu veux un environnement numérique plus simple, plus clair, plus toi ?',
        description: 'On commence par une session diagnostic — et tu repars déjà avec quelque chose.',
        ctaPrimary: { label: 'Réserver une session diagnostic', action: 'booking' },
      },
    },
  ],
}
