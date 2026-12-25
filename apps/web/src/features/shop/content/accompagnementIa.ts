import { LANDING_AI_IMAGES } from './shopLandingImages'

/** Textes de /accompagnement/ia. Les quatre niveaux sont sur devis : aucun n'est une offre de la boutique. */
export const AI_LEVELS = [
  {
    id: 'comprendre',
    tone: 'pale',
    image: LANDING_AI_IMAGES.understand,
    situation: 'Je débute',
    title: 'Comprendre',
    text: 'On regarde ce que l’IA et les agents savent faire, ce qu’ils font mal, et quelles données garder pour toi.',
    outcome: 'Tu repars avec 2 ou 3 usages utiles à ton métier.',
    format: 'Atelier, seul ou en équipe',
  },
  {
    id: 'creer',
    tone: 'lilac',
    image: LANDING_AI_IMAGES.practise,
    situation: 'Je l’utilise déjà un peu',
    title: 'Créer ton agent',
    text: 'On construit ensemble un assistant qui connaît ton contexte et prend en charge une tâche que tu répètes.',
    outcome: 'Tu repars avec ton agent, et tu sais le faire évoluer.',
    format: 'Formation, sur ton cas réel',
  },
  {
    id: 'tester',
    tone: 'learn',
    image: LANDING_AI_IMAGES.test,
    situation: 'J’ai une idée à tester',
    title: 'Tester ton idée',
    text: 'On fabrique un petit prototype sur un seul cas réel, pour voir si l’idée tient avant d’investir plus.',
    outcome: 'Tu repars avec une réponse claire\u00a0: on continue, on ajuste ou on arrête.',
    format: 'Prototype, ou POC',
  },
  {
    id: 'construire',
    tone: 'delegate',
    image: LANDING_AI_IMAGES.build,
    situation: 'Ça marche, je le veux au quotidien',
    title: 'Construire ton outil',
    text: 'Ton prototype devient une première version que tu utilises vraiment, reliée à tes outils.',
    outcome: 'Tu repars avec un outil en service, un guide et une prise en main.',
    format: 'Première version, ou MVP',
  },
] as const

export const AI_RULES = [
  { title: 'Tes données d’abord', text: 'On décide ensemble de ce que l’IA peut lire, et de ce qui reste chez toi.' },
  { title: 'C’est toi qui valides', text: 'L’agent prépare. Avant un envoi ou une décision, il te demande ton accord.' },
  { title: 'Utile, ou on s’arrête', text: 'Si une tâche va plus vite sans IA, je te le dis.' },
]

export const AI_QUESTIONS = [
  {
    question: 'Je ne suis pas technique. C’est pour moi\u00a0?',
    answer: 'Oui. Tu décris ta tâche avec tes mots, et on avance à partir de là. Le premier niveau ne demande aucune connaissance technique.',
  },
  {
    question: 'Quelle différence entre un chatbot et un agent\u00a0?',
    answer:
      'Un chatbot te répond. Un agent peut aussi agir\u00a0: lire un document, préparer un mail, remplir un tableau. Tu choisis ce qu’il peut faire seul et ce que tu valides.',
  },
  {
    question: 'Dois-je suivre les quatre niveaux\u00a0?',
    answer: 'Non. Tu commences là où tu en es et tu t’arrêtes quand tu as ce qu’il te faut.',
  },
  {
    question: 'Avec quels outils travailles-tu\u00a0?',
    answer: 'Surtout ChatGPT, Claude, Codex, Claude Code et n8n. On choisit selon ton besoin, tes données et ce que tu utilises déjà.',
  },
]
