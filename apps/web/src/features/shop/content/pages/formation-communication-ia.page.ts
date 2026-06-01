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
        title: 'Alléger la communication, l’administratif et le quotidien avec l’IA.',
        subtitle:
          'Un parcours pragmatique et sécurisé pour intégrer des outils IA simples dans vos vrais cas de travail — sans perdre la main.',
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
      id: 'method_core',
      type: 'bulletList',
      content: {
        title: 'Une méthode ancrée dans vos tâches réelles',
        items: [
          'On part de vos cas concrets : devis, e-mails, relances, organisation, reporting, contenus ou supports internes.',
          'On crée des prompts, modèles et automatisations réutilisables, adaptés à votre façon de travailler.',
          'On forme l’équipe en parallèle pour qu’elle sache refaire, ajuster et faire évoluer sans dépendre de nous.',
        ],
      },
    },
    {
      id: 'for_whom',
      type: 'bulletList',
      content: {
        title: 'Pour qui ?',
        items: [
          'Dirigeant·es de TPE ou responsables d’association qui veulent cadrer les usages IA sans complexité inutile.',
          'Managers et équipes support qui gèrent communication, administratif, commercial ou opérations.',
          'Structures qui veulent gagner du temps tout en gardant la main sur leurs outils, leurs données et leurs méthodes.',
          'Aucun prérequis technique : un ordinateur et vos comptes/outils existants suffisent pour démarrer.',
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
        title: 'Le déroulé en 8 étapes pragmatiques',
        items: [
          {
            title: '1. Diagnostic approfondi',
            description:
              'Identifier les tâches chronophages, les opportunités IA et sélectionner 2 à 5 priorités stratégiques.',
          },
          {
            title: '2. Objectifs concrets',
            description:
              'Définir les améliorations attendues et choisir 2 à 3 indicateurs simples pour mesurer les progrès.',
          },
          {
            title: '3. Cadre sécurisant',
            description:
              'Poser les règles d’usage, les bonnes pratiques et une mini charte pour protéger les informations sensibles.',
          },
          {
            title: '4. Outils appropriés',
            description:
              'Choisir des outils IA simples et fiables, adaptés à votre budget, vos contraintes et vos usages.',
          },
          {
            title: '5. Premiers modèles',
            description:
              'Créer les premiers prompts, modèles et structures réutilisables par l’équipe.',
          },
          {
            title: '6. Formation-action',
            description:
              'Travailler sur vos cas réels en atelier guidé pour obtenir des résultats pertinents et appropriables.',
          },
          {
            title: '7. Déploiement progressif',
            description:
              'Installer des routines légères dans l’entreprise ou l’équipe pour maintenir le cap sans surcharge.',
          },
          {
            title: '8. Mesure et ajustement',
            description:
              'Faire des bilans réguliers, ajuster les modèles et mettre à jour les pratiques selon les retours terrain.',
          },
        ],
      },
    },
    {
      id: 'deliverables',
      type: 'bulletList',
      content: {
        title: 'Les livrables du parcours',
        items: [
          'Compte rendu d’audit et cartographie des opportunités IA.',
          'Feuille de route IA à 30, 60 et 90 jours.',
          'Charte d’usage : bonnes pratiques, données, règles internes.',
          'Sélection d’outils recommandés et configuration de base.',
          'Bibliothèque de prompts et modèles adaptés à votre métier.',
          '2 à 5 cas d’usage mis en production selon le périmètre retenu.',
        ],
      },
    },
    {
      id: 'benefits',
      type: 'bulletList',
      content: {
        title: 'Les bénéfices attendus',
        items: [
          'Une montée en compétences durable, pas une simple démonstration ponctuelle.',
          'Des gains de temps mesurables sur les tâches répétitives et les productions récurrentes.',
          'Une meilleure qualité et cohérence dans les contenus, documents et réponses de l’équipe.',
          'Une adoption encadrée et responsable de l’IA, avec des règles compréhensibles par tous.',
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
            description:
              'Richard cadre les besoins, organise le parcours et veille à ce que l’IA s’intègre dans vos usages métier, étape par étape.',
            focus: ['Besoins et priorités', 'Organisation du parcours', 'Adoption par l’équipe'],
          },
          {
            name: 'Jérémie Alcaraz',
            role: 'Formateur Notion & IA',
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
        items: [
          'Financement possible via votre OPCO ou CPF, selon votre éligibilité.',
          'Le programme et les objectifs pédagogiques peuvent être formalisés pour votre dossier.',
          'Le tarif est établi sur devis selon le périmètre, le nombre de livrables et la durée d’accompagnement.',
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
            id: 'combien-de-temps',
            question: 'Combien de temps faut-il prévoir ?',
            answer:
              'La durée est ajustable. Nous recommandons un accompagnement sur plusieurs semaines, avec 1 à 2 sessions par semaine pour ancrer les usages.',
          },
          {
            id: 'financement-opco-cpf',
            question: 'Peut-on utiliser un financement OPCO ou CPF ?',
            answer:
              'Un financement peut être étudié selon votre éligibilité. Le programme et les objectifs pédagogiques seront à formaliser pour le dossier.',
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
