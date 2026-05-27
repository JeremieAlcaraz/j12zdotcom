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
        microCopy: 'À partir de 1000 € · cadré après un appel diagnostic',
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
              'On clarifie ta situation, ton espace actuel, tes blocages et ce que tu veux vraiment obtenir avec Notion.',
          },
          {
            title: 'Cadrage de l’accompagnement',
            description:
              'On choisit le périmètre, le rythme et les priorités, pour avancer sans surcharger ton agenda ni plaquer une méthode toute faite.',
          },
          {
            title: 'Sessions sur ton espace réel',
            description:
              'On travaille ensemble dans ton Notion, avec des décisions concrètes, des ajustements en direct et une base utilisable après chaque session.',
          },
        ],
      },
    },
    {
      id: 'testimonials_main',
      type: 'testimonials',
      content: {
        title: 'Des retours qui comptent',
        source: { mode: 'manual' },
        items: [
          {
            quote:
              'Grâce à lui, je commence enfin à dompter Notion, mais surtout, il m’a aidée à mettre de l’ordre dans ma vie pro ET perso. Il est super patient, il explique clairement, et surtout, il s’adapte à moi et à mes besoins.',
            author: 'Delphine D.',
            role: 'Webdesign & identité visuelle pour TPE et indépendants',
            rating: 5,
            photo: '/images/shop/reviews/delphine-deschamps.webp',
            sourceLabel: 'LinkedIn',
            sourceUrl: 'https://www.linkedin.com/in/delphine-deschamps-glappy/',
            offerTypes: ['formation'],
            offerSlugs: ['formation-notion'],
          },
          {
            quote:
              'Jérémie m’a permis de structurer ma productivité avec Notion. Sa maîtrise de l’outil et sa capacité à personnaliser chaque système selon mes besoins m’ont permis de gagner en clarté et en efficacité très rapidement.',
            author: 'Laura H.',
            role: 'Brand & Content Manager · B2B',
            rating: 5,
            photo: '/images/shop/reviews/laura-hoyez.webp',
            sourceLabel: 'LinkedIn',
            sourceUrl: 'https://www.linkedin.com/in/laura-hoyez/en/',
            offerTypes: ['formation'],
            offerSlugs: ['formation-notion'],
          },
          {
            quote:
              'Je ne peux que le recommander pour sa douceur, sa pédagogie, sa patience. Ses ateliers sont parfaitement structurés et permettent de prendre en main Notion de manière progressive et concrète.',
            author: 'Carine T.',
            role: 'Amélioration continue · Accompagnement bien-être',
            rating: 5,
            photo: '/images/shop/reviews/carine-tessier.webp',
            sourceLabel: 'LinkedIn',
            sourceUrl: 'https://www.linkedin.com/in/carine-tessier/',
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
            answer: "L’accompagnement commence à partir de 1000 €. Le tarif final dépend du périmètre, du nombre de sessions et du niveau de mise en place souhaité. On le clarifie ensemble après l’appel découverte, avant de commencer.",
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
