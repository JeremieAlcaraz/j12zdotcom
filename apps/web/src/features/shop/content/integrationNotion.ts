import { LANDING_STEP_IMAGES } from './shopLandingImages'

/** Textes de /shop/integration-notion. Titre, description et prix viennent de l'offre publiée. */
export const INTEGRATION_SITUATIONS = [
  'Tes informations sont dispersées entre plusieurs outils',
  'Tu répètes chaque semaine les mêmes tâches à la main',
  'Tu préfères déléguer plutôt que tout apprendre d’abord',
]

type IntegrationStep = {
  title: string
  image: (typeof LANDING_STEP_IMAGES)[keyof typeof LANDING_STEP_IMAGES]
  text: string
  /** Moment où le client décide ou reçoit quelque chose. */
  tag?: string
}

export const INTEGRATION_STEPS: IntegrationStep[] = [
  {
    title: 'Diagnostiquer',
    image: LANDING_STEP_IMAGES.diagnose,
    text: 'On regarde ta façon de travailler, tes outils et ce qui te prend du temps.',
    tag: 'Tu reçois un devis clair',
  },
  {
    title: 'Dessiner',
    image: LANDING_STEP_IMAGES.design,
    text: 'Je te propose la structure de ton espace, avant de construire quoi que ce soit.',
    tag: 'Tu la valides',
  },
  {
    title: 'Installer',
    image: LANDING_STEP_IMAGES.install,
    text: 'Je mets en place les bases, les vues et les modèles dans ton Notion.',
  },
  {
    title: 'Automatiser',
    image: LANDING_STEP_IMAGES.automate,
    text: 'Je relie tes outils avec n8n. Chaque automatisation est testée et documentée.',
  },
  {
    title: 'Transmettre',
    image: LANDING_STEP_IMAGES.handOver,
    text: 'On prend ton espace en main ensemble, et tu gardes un guide court.',
    tag: 'Tu es autonome',
  },
]

export const INTEGRATION_DELIVERABLES = [
  'Un espace Notion configuré pour ton activité',
  'Tes automatisations, testées et documentées',
  'Une session de prise en main et un guide court',
  '2 allers-retours de corrections',
  '30 jours de suivi après la livraison',
]

export const INTEGRATION_QUESTIONS = [
  {
    question: 'Combien coûte une intégration Notion ?',
    answer:
      'Cela dépend du nombre de bases, d’outils à relier et d’automatisations. On en parle pendant l’appel diagnostic, puis tu reçois un devis. Rien ne démarre avant ton accord.',
  },
  {
    question: 'Quels outils peux-tu relier à Notion ?',
    answer:
      'Je travaille avec Notion et n8n. Pour tes autres outils, je vérifie pendant l’appel ce qui est possible, avant de t’envoyer le devis.',
  },
  {
    question: 'J’ai déjà un espace Notion. On repart de zéro ?',
    answer: 'Pas forcément. On regarde ce qui fonctionne déjà et on garde ce qui t’est utile.',
  },
  {
    question: 'Et si quelque chose ne me convient pas ?',
    answer:
      'Deux allers-retours de corrections sont inclus. Après la livraison, tu as aussi 30 jours de suivi pour poser tes questions et ajuster ce qui coince.',
  },
]
