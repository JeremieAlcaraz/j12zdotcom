/** Offres Notion comparées sur /shop. Les tarifs publics de référence restent ceux des fiches. */
export const NOTION_OFFERS = [
  {
    id: 'coaching-session',
    slug: 'coaching-notion',
    name: 'Coaching, 1 session',
    goal: 'Débloquer un point précis',
    format: '1 h en individuel',
    price: '100 €',
  },
  {
    id: 'coaching-carnet',
    slug: 'coaching-notion',
    name: 'Coaching, carnet de 5 sessions',
    goal: 'Avancer sur ton espace, à ton rythme',
    format: '5 sessions, valables 3 mois',
    price: '420 €',
  },
  {
    id: 'formation',
    slug: 'formation-notion',
    name: 'Formation Notion',
    goal: 'Suivre un programme complet',
    format: '7 h',
    price: 'À partir de 1 000 €',
  },
  {
    id: 'integration',
    slug: 'integration-notion',
    name: 'Intégration Notion',
    goal: 'Déléguer l’installation et les automatisations',
    format: 'Projet cadré après un appel diagnostic',
    price: 'Sur devis',
  },
] as const

export const DISCOVERY_CALL_URL = 'https://cal.com/jeremiealcaraz/rdv-decouverte'

export const SHOP_FAQ = [
  {
    id: 'shop-choisir',
    question: 'Coaching, formation ou intégration : comment choisir ?',
    answer:
      'Le coaching répond à tes questions du moment. La formation t’apprend à construire ton espace avec un programme complet. L’intégration est faite pour toi si tu préfères déléguer.',
  },
  {
    id: 'shop-hesitation',
    question: 'Et si j’hésite encore ?',
    answer: 'Réserve un appel découverte de 20 minutes, sans engagement. On regarde ta situation et je te dis ce qui me semble le plus adapté.',
  },
  {
    id: 'shop-devis',
    question: 'Comment se passe un devis d’intégration ?',
    answer: 'On commence par un appel diagnostic. Tu reçois ensuite un devis qui précise ce qui est inclus. Rien ne démarre avant ton accord.',
  },
  {
    id: 'shop-financement',
    question: 'Est-ce que ma formation peut être financée ?',
    answer: 'Financement possible selon ton éligibilité, à étudier au cas par cas. On en parle pendant l’appel découverte.',
  },
]
