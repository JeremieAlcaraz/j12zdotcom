import type { ProductPageConfig } from '../productPageConfig'

const bookingHref = 'https://cal.com/jeremiealcaraz/rdv-decouverte-communication-ia'
const bookingCalLink = 'jeremiealcaraz/rdv-decouverte-communication-ia'

export const formationCommunicationIaConfig: ProductPageConfig = {
  pageId: 'formation-communication-ia-v1',
  offerType: 'formation',
  sections: [
    {
      id: 'hero_main',
      type: 'hero',
      content: {
        eyebrow: 'Formation-Action · Communication & IA',
        title: 'Mettre l’IA au service de votre quotidien.',
        subtitle:
          'Communication, administratif et organisation : un parcours concret pour intégrer l’IA dans vos vrais usages, sans perdre la main.',
        microCopy: 'Pour TPE, associations et petites équipes · Financement possible selon éligibilité',
        ctaPrimary: { label: 'Discuter de votre projet de formation', action: 'booking' },
        ctaSecondary: { label: 'Voir le déroulé', action: 'anchor', target: 'training_journey' },
      },
    },
    {
      id: 'concrete_results',
      type: 'beforeAfter',
      content: {
        title: 'Ce que ça change concrètement',
        beforeLabel: 'Aujourd’hui : l’IA reste dispersée',
        afterLabel: 'Après : l’équipe sait quoi faire',
        items: [
          {
            before: 'Les e-mails, relances, devis ou contenus repartent souvent de zéro.',
            after: 'L’équipe s’appuie sur des prompts et modèles IA réutilisables.',
          },
          {
            before: 'Les outils IA sont testés au hasard, sans cadre partagé.',
            after: 'Vous posez des règles simples pour protéger les données et garder un usage responsable.',
          },
          {
            before: 'Les tâches administratives et de communication prennent beaucoup de place.',
            after: 'Les routines deviennent plus fluides, cohérentes et faciles à transmettre.',
          },
        ],
      },
    },
    {
      id: 'training_format',
      type: 'modules',
      content: {
        title: 'Le format de la formation-action',
        items: [
          {
            title: 'Durée ajustable',
            description:
              'Le parcours s’adapte à votre périmètre. Nous recommandons plusieurs semaines pour ancrer les usages durablement.',
          },
          {
            title: 'Rythme progressif',
            description:
              '1 à 2 sessions par semaine, en présentiel, distanciel ou hybride selon votre organisation.',
          },
          {
            title: 'Inter-sessions guidées',
            description:
              'Des exercices pratiques, du support asynchrone et des retours sur livrables pour avancer entre les rendez-vous.',
          },
        ],
      },
    },
    {
      id: 'training_journey',
      type: 'modules',
      content: {
        title: 'Un parcours en 4 temps',
        display: 'stepper',
        items: [
          {
            title: 'Cadrer vos besoins',
            description:
              'Identifier les tâches chronophages, vos priorités et quelques objectifs simples pour concentrer l’accompagnement sur ce qui compte vraiment.',
          },
          {
            title: 'Sécuriser les usages',
            description:
              'Poser les règles IA, les bonnes pratiques, les données à protéger et un cadre commun pour avancer sans improviser.',
          },
          {
            title: 'Construire vos modèles',
            description:
              'Créer des prompts, modèles, routines et automatisations douces directement à partir de vos vrais cas de travail.',
          },
          {
            title: 'Transmettre et ancrer',
            description:
              'Former l’équipe, ajuster les livrables, installer l’autonomie et repartir avec une feuille de route claire.',
          },
        ],
      },
    },
    {
      id: 'deliverables',
      type: 'bulletList',
      content: {
        title: 'Ce avec quoi vous repartez',
        display: 'checklist',
        items: [
          'Audit et cartographie des opportunités IA.',
          'Feuille de route IA à 30, 60 et 90 jours.',
          'Charte d’usage : bonnes pratiques, données, règles internes.',
          'Sélection d’outils recommandés et configuration de base.',
          'Bibliothèque de prompts et modèles adaptés à votre métier.',
          '2 à 5 cas d’usage mis en production selon le périmètre retenu.',
        ],
      },
    },
    {
      id: 'instructors_duo',
      type: 'duoInstructors',
      content: {
        title: 'Un duo pour cadrer, outiller et transmettre',
        intro:
          'Richard et Jérémie interviennent ensemble pour relier vos usages métier, vos contraintes d’équipe et la mise en place concrète des outils IA.',
        members: [
          {
            name: 'Richard Préau',
            role: 'Cadrage projet & usages métier',
            affiliation: 'Fondateur de l’agence Ulysse le chat',
            affiliationLink: { label: 'Ulysse le chat', href: 'https://ulysselechat.fr/' },
            photo: '/images/shop/instructors/richard-preau.jpg',
            photoWebp: '/images/shop/instructors/richard-preau.webp',
            photoAlt: 'Portrait de Richard Préau',
            socialLinks: [
              { label: 'LinkedIn de Richard Préau', href: 'https://www.linkedin.com/in/richard-pr%C3%A9au-596b6286/', icon: 'linkedin' },
            ],
            description:
              'Richard cadre les besoins, organise le parcours et veille à ce que l’IA s’intègre dans vos usages métier, étape par étape.',
            focus: ['Besoins et priorités', 'Organisation du parcours', 'Adoption par l’équipe'],
          },
          {
            name: 'Jérémie Alcaraz',
            role: 'Formateur Notion & IA',
            photo: '/images/shop/instructors/jeremie-alcaraz.jpg',
            photoWebp: '/images/shop/instructors/jeremie-alcaraz.webp',
            photoAlt: 'Portrait de Jérémie Alcaraz',
            socialLinks: [
              { label: 'LinkedIn de Jérémie Alcaraz', href: 'https://www.linkedin.com/in/jeremie-alcaraz/', icon: 'linkedin' },
            ],
            description:
              'Jérémie met en place les outils en douceur — paramétrages, automatisations, prompts et modèles — pour que tout reste simple, fiable et utilisable au quotidien.',
            focus: ['Prompts et modèles', 'Automatisations douces', 'Transmission des pratiques'],
          },
        ],
      },
    },
    {
      id: 'financing',
      type: 'bulletList',
      content: {
        title: 'Financement et tarif',
        display: 'pricing',
        priceLabel: 'À partir de 3000\u00A0€',
        priceSubtext: 'pour 3 mois d’accompagnement',
        note: 'Le rendez-vous découverte sert à vérifier le bon format avant toute démarche administrative.',
        items: [
          'Le devis est ajusté selon le périmètre, la durée et les livrables attendus.',
          'Un financement peut être étudié selon votre situation, le montage retenu et votre éligibilité.',
          'Si un dossier est pertinent, le programme et les objectifs pédagogiques peuvent être formalisés.',
          'Aucune prise en charge OPCO ou CPF n’est automatique ni garantie.',
        ],
      },
    },
    {
      id: 'calendar_ctb_main',
      type: 'calendarCtb',
      content: {
        title: 'Prenons le temps de parler de votre projet',
        description:
          'Réservez un rendez-vous découverte pour vérifier ensemble si ce parcours est adapté à votre structure, vos besoins et votre calendrier.',
        bullets: [
          'Rendez-vous découverte dédié Communication & IA',
          'Clarification de vos besoins et de vos priorités',
          'Première recommandation sur le format et le périmètre',
        ],
        calLink: bookingCalLink,
        calNamespace: 'rdv-decouverte-communication-ia',
        embedMinHeight: 680,
        ctaFallback: { label: 'Ouvrir l’agenda dans un nouvel onglet', action: 'url', href: bookingHref },
      },
    },
    {
      id: 'faq_main',
      type: 'faq',
      content: {
        title: 'Questions fréquentes',
        items: [
          {
            id: 'faut-il-etre-technique',
            question: 'Faut-il déjà être à l’aise techniquement ?',
            answer:
              'Non. Le parcours est conçu pour des équipes non techniques. On part de vos outils existants et on avance progressivement.',
          },
          {
            id: 'quels-cas-d-usage',
            question: 'Quels cas d’usage peut-on travailler ?',
            answer:
              'E-mails, relances, devis, contenus, reporting, organisation interne, supports clients ou procédures. Le choix dépend de vos priorités.',
          },
          {
            id: 'travaille-t-on-sur-nos-vrais-cas',
            question: 'Travaille-t-on sur nos vrais cas ou sur des exemples génériques ?',
            answer:
              'On part de vos cas concrets : devis, e-mails, relances, organisation, reporting, contenus ou supports internes. Les prompts, modèles et automatisations sont construits à partir de votre façon de travailler, puis transmis à l’équipe pour qu’elle puisse les ajuster sans dépendre de nous.',
          },
          {
            id: 'a-qui-s-adresse-le-parcours',
            question: 'À qui s’adresse ce parcours ?',
            answer:
              'Il s’adresse aux dirigeant·es de TPE, responsables d’association, managers et équipes support qui gèrent communication, administratif, commercial ou opérations. Aucun prérequis technique n’est nécessaire : un ordinateur et vos comptes/outils existants suffisent pour démarrer.',
          },
          {
            id: 'combien-de-temps',
            question: 'Combien de temps faut-il prévoir ?',
            answer:
              'La durée est ajustable. Nous recommandons un accompagnement sur plusieurs semaines, avec 1 à 2 sessions par semaine pour ancrer les usages.',
          },
          {
            id: 'financement-opco-cpf',
            question: 'Peut-on utiliser un financement OPCO ou CPF ?',
            answer:
              'Le parcours démarre à partir de 3000 € pour 3 mois d’accompagnement. Un financement peut être étudié selon votre situation, le montage retenu et votre éligibilité. Il n’y a pas de prise en charge automatique : le programme, les objectifs pédagogiques et les éléments utiles sont formalisés uniquement si le dossier est pertinent.'
          },
        ],
      },
    },
    {
      id: 'final_cta',
      type: 'finalCta',
      content: {
        title: 'Envie d’intégrer l’IA sans perdre la main ?',
        description:
          'Réservez un rendez-vous découverte. On clarifie vos besoins, vos contraintes et le format le plus adapté à votre structure.',
        ctaPrimary: { label: 'Discuter de votre projet de formation', action: 'booking' },
      },
    },
  ],
}
