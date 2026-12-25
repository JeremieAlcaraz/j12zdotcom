import { FORMATION_IMAGES } from './shopLandingImages'

/** Textes de /shop/formation-notion. Titre SEO, description et prix viennent de l'offre publiée. */
export const FORMATION_MOODS = [
  {
    tone: 'pale',
    image: FORMATION_IMAGES.before,
    title: 'Avant, ça chauffe',
    lines: [
      'Tu copies des templates complexes qui finissent à l’abandon',
      'Ouvrir ton Notion t’angoisse un peu',
      'Tu règles ton outil au lieu d’avancer sur tes projets',
    ],
  },
  {
    tone: 'lilac',
    image: FORMATION_IMAGES.after,
    title: 'Après, ça respire',
    lines: [
      'Ton espace ne contient que ce qui t’est utile',
      'Tu sais où trouver et où ranger',
      'Ton outil suit ton rythme, pas l’inverse',
    ],
  },
]

export const FORMATION_PARTS = [
  {
    tone: 'pale',
    image: FORMATION_IMAGES.declutter,
    title: 'L’épuration',
    text: 'On fait le vide. Tu gardes l’essentiel, tu laisses partir le reste.',
  },
  {
    tone: 'blue',
    image: FORMATION_IMAGES.build,
    title: 'L’architecture',
    text: 'On construit les bases dont tu as besoin, reliées entre elles, dans ton vrai espace.',
  },
  {
    tone: 'lilac',
    image: FORMATION_IMAGES.soften,
    title: 'La douceur',
    text: 'On rend ton espace agréable, avec des routines simples pour qu’il dure.',
  },
]

export const FORMATION_STEPS = [
  { title: 'Le diagnostic', text: 'On clarifie ta situation, tes blocages et ce que tu attends de Notion.' },
  { title: 'Le cadrage', text: 'On choisit les priorités et le rythme, sans surcharger ton agenda.' },
  {
    title: 'Les sessions',
    text: 'On travaille dans ton Notion. Après chaque session, tu repars avec une base que tu peux utiliser.',
  },
]

/** amount : prix de départ sans « à partir de », lu dans l'offre publiée. */
export const buildFormationQuestions = (amount: string) => [
  {
    question: 'Faut-il déjà connaître Notion ?',
    answer: 'Pas du tout. On revoit ensemble les bases dont tu as besoin, sans jargon.',
  },
  {
    question: 'Combien de temps ça va me prendre ?',
    answer:
      'La formation dure 7 h, découpées en sessions courtes que tu appliques tout de suite dans ton espace. Tu n’y passes pas tes week-ends.',
  },
  {
    question: `Pourquoi « à partir de » ${amount} ?`,
    answer:
      'Le tarif dépend de ce qu’on construit et du nombre de sessions. On le fixe ensemble après l’appel découverte, avant de commencer.',
  },
  {
    question: 'Est-ce que ma formation peut être financée ?',
    answer:
      'Oui, c’est possible. Je travaille avec des organismes partenaires certifiés Qualiopi, qui portent la formation et le dossier. La prise en charge dépend de ta situation : on la vérifie ensemble pendant l’appel découverte, avant de commencer.',
  },
]
