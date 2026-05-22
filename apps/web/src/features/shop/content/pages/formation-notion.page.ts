import type { ProductPageConfig } from '../productPageConfig'

export const formationNotionConfig: ProductPageConfig = {
  pageId: 'formation-notion-v2',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation Notion · Productivité Douce',
        title: "Moins d'outils. Plus d'espace pour penser.",
        subtitle:
          "Construis un espace Notion simple, fiable et vraiment utile. Une méthode accompagnée pour t'organiser sans stress, sans culpabilité et retrouver une charge mentale légère.",
        microCopy: 'À partir de 600 € · cadré après un appel diagnostic',
        ctaPrimary: { label: 'Réserver un appel découverte', action: 'booking' },
        ctaSecondary: { label: 'Voir l’accompagnement', action: 'anchor', target: 'accompaniment_method' },
      },
      media: {
        assetKey: 'formation-notion.productivite-douce.hero',
        src: '/covers/shop/soft-offers/formation-notion-hero-light.webp',
        alt: 'Jérémie Alcaraz dans un bureau clair et calme, prêt à accompagner une organisation Notion plus douce.',
        placeholder: false,
      },
    },
    {
      id: 'results_before_after',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        items: [
          {
            before: "Tu as essayé de copier des templates complexes qui finissent à l'abandon.",
            after: "Un système minimaliste qui ne contient que ce qui t'est vraiment utile.",
          },
          {
            before: "L'idée même d'ouvrir ton Notion te crée une légère anxiété.",
            after: 'Une clarté immédiate : tu sais exactement où trouver et où ranger.',
          },
          {
            before: "Tu passes plus de temps à paramétrer ton outil qu'à avancer sur tes projets.",
            after: "Un outil qui se fond dans ton quotidien au lieu de t'imposer son rythme.",
          },
        ],
      },
    },
    {
      id: 'gentle_philosophy',
      type: 'bulletList',
      content: {
        title: 'La productivité ne devrait pas ressembler à une punition.',
        items: [
          'Pas une machine à cocher des cases. — Ici, l’organisation reste au service de ton attention.',
          'Une base qui soutient tes journées. — On construit une fondation discrète, fiable, qui allège ta charge mentale.',
          'Ton rythme avant la méthode. — On avance avec ton fonctionnement réel, sans t’imposer une recette générique.',
        ],
      },
    },
    {
      id: 'accompaniment_method',
      type: 'modules',
      content: {
        title: 'Ce qu’on construit ensemble',
        items: [
          {
            title: "1. L'Épuration",
            description:
              "Faire le vide. Identifier ce qui est vraiment essentiel pour toi et laisser partir le reste. La base de la charge mentale allégée.",
          },
          {
            title: "2. L'Architecture",
            description:
              'Construire tes fondations sur Notion : les bases essentielles, structurées de manière logique et connectée, sur ton espace réel.',
          },
          {
            title: '3. La Douceur',
            description:
              "Rendre l'outil agréable : design, espaces de respiration et routines de maintenance pour que ton système survive au temps.",
          },
        ],
        ctaInline: { label: 'Réserver un appel découverte', action: 'booking' },
      },
    },
    {
      id: 'offer_format',
      type: 'modules',
      content: {
        title: 'Le déroulé de l’accompagnement',
        items: [
          {
            title: 'Diagnostic initial',
            description:
              'On commence par clarifier ta situation, ton espace actuel, tes blocages et le niveau d’accompagnement vraiment utile.',
          },
          {
            title: 'Accompagnement sur mesure',
            description:
              'Les sessions se font ensemble, sur ton espace Notion réel, avec des décisions concrètes plutôt qu’une méthode plaquée.',
          },
          {
            title: 'Un cadre clair avant de commencer',
            description:
              'On définit ensemble le périmètre, le rythme et le niveau de mise en place nécessaire, pour que l’accompagnement reste simple, utile et réaliste.',
          },
        ],
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Ils ont arrêté de se battre contre leur organisation',
        source: { mode: 'manual' },
        items: [
          {
            quote:
              "J'ai enfin arrêté de me battre contre mon système d'organisation. J'ai un Notion qui me ressemble, tout en douceur. C'est un soulagement quotidien.",
            author: 'Camille',
            role: 'Créatrice indépendante',
            rating: 5,
            offerTypes: ['formation'],
            offerSlugs: ['formation-notion'],
          },
        ],
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Réserve un créneau pour poser les bases',
        description:
          "Choisis un créneau dans mon agenda Cal.com. En 20 minutes, on clarifie ta situation et on vérifie si cet accompagnement est le bon format pour toi.",
        bullets: [
          'Appel découverte de 20 min, sans engagement',
          'Diagnostic initial de ton espace et de tes blocages',
          'Recommandation claire sur le format et le tarif adapté',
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
        title: 'Quelques précisions',
        items: [
          {
            id: 'faut-il-deja-connaitre-notion',
            question: 'Faut-il déjà connaître Notion ?',
            answer: 'Absolument pas. On reverra les bases nécessaires de manière très pragmatique. Aucun jargon inutile.',
          },
          {
            id: 'combien-de-temps-cela-va-t-il-me-prendre',
            question: 'Combien de temps cela va-t-il me prendre ?',
            answer: "L'objectif n'est pas d'y passer tes week-ends. Les sessions sont conçues pour être courtes, digestes et directement applicables sur ton propre espace.",
          },
          {
            id: 'quels-sont-tes-tarifs',
            question: 'Quels sont tes tarifs ?',
            answer: "L’accompagnement commence à partir de 600 €. Le tarif final dépend du périmètre, du nombre de sessions et du niveau de mise en place souhaité. On le clarifie ensemble après l’appel découverte, avant de commencer.",
          },
          {
            id: 'opco-cpf-financement',
            question: 'Est-ce que je peux utiliser un financement OPCO ou CPF ?',
            answer: "Selon ton statut et le format retenu, certains financements peuvent être étudiés, notamment OPCO ou CPF. On en parle pendant l’appel découverte pour vérifier ce qui est possible dans ton cas.",
          },
          {
            id: 'comment-se-deroule-l-accompagnement',
            question: "Comment se déroule l'accompagnement ?",
            answer: "Après l’appel découverte pour valider que cette approche te correspond, on planifie les sessions. C'est du sur-mesure, adapté à ton cerveau.",
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Prendre le temps d’en parler',
        description:
          "Réserve un créneau de 20 minutes. C'est sans engagement et sans pression de vente. Juste une conversation pour comprendre tes besoins.",
        ctaPrimary: { label: 'Réserver mon appel découverte', action: 'booking' },
      },
    },
  ],
}
