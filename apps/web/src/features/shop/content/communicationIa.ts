import { COMMUNICATION_IMAGES } from './shopLandingImages'

/** Textes de /shop/formation-communication-ia (vouvoiement). Titre SEO, description, prix et agenda viennent de l'offre publiée. */
export const COMMUNICATION_MOODS = [
  {
    tone: 'pale',
    image: COMMUNICATION_IMAGES.before,
    title: 'Aujourd’hui, l’IA se disperse',
    lines: [
      'Vos e-mails et vos devis repartent de zéro',
      'Chacun teste ses outils dans son coin',
      'L’administratif prend toute la place',
    ],
  },
  {
    tone: 'lilac',
    image: COMMUNICATION_IMAGES.after,
    title: 'Après, l’équipe avance ensemble',
    lines: [
      'Vos modèles sont prêts et partagés',
      'Vos données sont protégées par des règles simples',
      'Vos habitudes se transmettent facilement',
    ],
  },
]

export const COMMUNICATION_STEPS = [
  {
    tone: 'lilac',
    image: COMMUNICATION_IMAGES.frame,
    title: 'Cadrer',
    text: 'On repère les tâches qui vous prennent du temps et on choisit vos priorités.',
  },
  {
    tone: 'pale',
    image: COMMUNICATION_IMAGES.secure,
    title: 'Sécuriser',
    text: 'On pose les règles : quelles données protéger, quoi confier à l’IA ou non.',
  },
  {
    tone: 'lilac',
    image: COMMUNICATION_IMAGES.build,
    title: 'Construire',
    text: 'On crée vos prompts, vos modèles et vos automatisations, sur vos vrais dossiers.',
  },
  {
    tone: 'pale',
    image: COMMUNICATION_IMAGES.handOver,
    title: 'Transmettre',
    text: 'L’équipe prend la main et repart avec une feuille de route claire.',
  },
]

export const COMMUNICATION_DELIVERABLES = [
  'Une carte des tâches que l’IA peut alléger',
  'Une feuille de route à 30, 60 et 90 jours',
  'Une charte d’usage : données, règles, bonnes pratiques',
  'Vos outils choisis et configurés',
  'Une bibliothèque de prompts et de modèles pour votre métier',
  '2 à 5 usages en place, selon votre projet',
]

type TeamMember = {
  name: string
  linkedin: string
  photo: { src: string; width: number; height: number }
  role: string
  company?: { label: string; href: string }
  text: string
}

export const COMMUNICATION_TEAM: TeamMember[] = [
  {
    name: 'Richard Préau',
    linkedin: 'https://www.linkedin.com/in/richard-pr%C3%A9au-596b6286/',
    photo: { src: '/images/shop/instructors/richard-preau.webp', width: 640, height: 640 },
    role: 'Fondateur de l’agence',
    company: { label: 'Ulysse le chat', href: 'https://ulysselechat.fr/' },
    text: 'Il cadre vos besoins, organise le parcours et veille à ce que l’IA trouve sa place dans votre métier.',
  },
  {
    name: 'Jérémie Alcaraz',
    linkedin: 'https://www.linkedin.com/in/jeremie-alcaraz/',
    photo: { src: '/images/about/jeremie-portrait.webp', width: 1100, height: 1100 },
    role: 'Consultant, formateur et intégrateur Notion et IA',
    text: 'Il met en place les outils, les prompts et les automatisations, en douceur, puis vous les transmet.',
  },
]

/** price : prix de départ avec « À partir de », lu dans l'offre publiée. */
export const buildCommunicationQuestions = (price: string) => [
  {
    question: 'Faut-il être à l’aise avec la technique ?',
    answer: 'Non. On part de vos outils actuels et on avance pas à pas. Un ordinateur et vos comptes habituels suffisent.',
  },
  {
    question: 'Sur quoi peut-on travailler ?',
    answer:
      'E-mails, relances, devis, contenus, comptes rendus, organisation, procédures : vos vrais dossiers, choisis selon vos priorités.',
  },
  {
    question: 'Combien de temps faut-il prévoir ?',
    answer:
      'On conseille plusieurs semaines, avec 1 à 2 sessions par semaine, sur place, à distance ou les deux. Entre les sessions, vous pratiquez et on vous fait des retours.',
  },
  {
    question: 'Combien ça coûte ?',
    answer: `${price} pour 3 mois d’accompagnement. Le devis dépend de votre projet, de la durée et de ce que vous voulez mettre en place.`,
  },
  {
    question: 'La formation peut-elle être financée ?',
    answer:
      'Oui, c’est possible. Nous travaillons avec des organismes partenaires certifiés Qualiopi, qui portent la formation et le dossier. La prise en charge dépend de votre situation : on la vérifie ensemble pendant l’appel découverte, avant de commencer.',
  },
]
