import type { ProductPageConfig } from '../productPageConfig'

export const integrationNotionConfig: ProductPageConfig = {
  pageId: 'integration-notion-v1',
  offerType: 'integration',
  layout: 'editorial',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Consultant Notion · Intégration',
        title: 'Ton espace Notion installé, relié à tes outils et prêt à l’emploi.',
        subtitle:
          'Tu expliques comment tu travailles. Je construis ton espace, j’automatise ce qui se répète et je te montre comment t’en servir.',
        microCopy: 'Sur devis · après un appel diagnostic',
        ctaPrimary: { label: 'Réserver un appel diagnostic', action: 'booking' },
        ctaSecondary: { label: 'Voir les étapes', action: 'anchor', target: 'integration_steps' },
      },
      media: {
        assetKey: 'integration-notion.hero',
        src: '/covers/shop/soft-offers/formation-notion-hero-light.webp',
        alt: 'Jérémie Alcaraz dans un bureau clair et calme.',
        placeholder: false,
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Un consultant Notion, pour qui ?',
        display: 'checklist',
        items: [
          'Tu es freelance ou vous êtes une petite équipe.',
          'Tu veux déléguer l’installation plutôt que tout apprendre d’abord.',
          'Tes informations sont dispersées entre plusieurs outils.',
          'Tu répètes chaque semaine les mêmes tâches à la main.',
        ],
      },
    },
    {
      id: 'integration_steps',
      type: 'modules',
      content: {
        title: 'Comment ça se passe',
        display: 'stepper',
        items: [
          {
            title: 'Diagnostiquer',
            description: 'On regarde ta façon de travailler, tes outils et ce qui te fait perdre du temps. Tu reçois ensuite un devis clair.',
          },
          {
            title: 'Dessiner',
            description: 'Je te propose la structure de ton espace. Tu la valides avant que je construise quoi que ce soit.',
          },
          {
            title: 'Installer',
            description: 'Je mets en place les bases, les vues et les modèles prévus dans ton espace Notion.',
          },
          {
            title: 'Automatiser',
            description: 'Je relie Notion à tes outils avec n8n, je teste chaque automatisation et je la documente.',
          },
          {
            title: 'Transmettre',
            description: 'On fait une session de prise en main ensemble, et tu gardes un guide court pour la suite.',
          },
        ],
      },
    },
    {
      id: 'deliverables',
      type: 'bulletList',
      content: {
        title: 'Ce que tu reçois',
        display: 'checklist',
        items: [
          'Un espace Notion configuré pour ton activité.',
          'Les automatisations convenues, testées et documentées.',
          'Une session de prise en main.',
          'Un guide court pour t’y retrouver ensuite.',
        ],
      },
    },
    {
      id: 'pricing_main',
      type: 'bulletList',
      content: {
        title: 'Le cadre, sans surprise',
        display: 'pricing',
        priceEyebrow: 'Tarif',
        priceLabel: 'Sur devis',
        priceSubtext: 'après un appel diagnostic',
        note: 'Le devis précise ce qui est inclus. Tu décides ensuite.',
        ctaInline: { label: 'Réserver un appel diagnostic', action: 'booking' },
        items: [
          '2 allers-retours de corrections inclus.',
          '30 jours de suivi après la livraison.',
          'Notion et n8n comme base de travail.',
          'Tes autres outils sont vérifiés pendant l’appel, avant le devis.',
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
            id: 'integration-prix',
            question: 'Combien coûte une intégration Notion ?',
            answer:
              'Cela dépend du nombre de bases, d’outils à relier et d’automatisations. On en parle pendant l’appel diagnostic, puis tu reçois un devis. Rien ne démarre avant ton accord.',
          },
          {
            id: 'integration-outils',
            question: 'Quels outils peux-tu relier à Notion ?',
            answer:
              'Je travaille avec Notion et n8n. Pour tes autres outils, je vérifie pendant l’appel ce qui est possible, avant de t’envoyer le devis.',
          },
          {
            id: 'integration-existant',
            question: 'J’ai déjà un espace Notion. On repart de zéro ?',
            answer: 'Pas forcément. On regarde ce qui fonctionne déjà et on garde ce qui t’est utile.',
          },
          {
            id: 'integration-corrections',
            question: 'Et si quelque chose ne me convient pas ?',
            answer:
              'Deux allers-retours de corrections sont inclus. Après la livraison, tu as aussi 30 jours de suivi pour poser tes questions et ajuster ce qui coince.',
          },
          {
            id: 'integration-ou-formation',
            question: 'Intégration ou formation : que choisir ?',
            answer:
              'L’intégration si tu veux déléguer la mise en place. La formation si tu veux apprendre à construire ton espace toi-même. Si tu hésites, on en parle pendant l’appel.',
          },
        ],
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Parlons de ton espace',
        description: 'Choisis un créneau. En 20 minutes, on regarde ta situation et on voit si une intégration est la bonne solution.',
        bullets: [
          'Un appel de 20 min, sans engagement',
          'Un premier tour de tes outils et de tes tâches répétitives',
          'Un devis ensuite, si on avance ensemble',
        ],
        calLink: 'jeremiealcaraz/rdv-decouverte',
        calNamespace: 'rdv-decouverte',
        ctaFallback: { label: 'Ouvrir l’agenda dans un nouvel onglet', action: 'url', href: 'https://cal.com/jeremiealcaraz/rdv-decouverte' },
      },
    },
  ],
}
