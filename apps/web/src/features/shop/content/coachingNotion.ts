import { formatOfferPrice } from '../model/price'
import { COACHING_IMAGES } from './shopLandingImages'

/**
 * Textes de /shop/coaching-notion. Titre, description et prix de la session viennent de l'offre publiée.
 * Le carnet n'a pas de fiche à lui : son tarif public est défini ici, et relu par /accompagnement/notion.
 */
const PACK = { price: 420, sessions: 5, months: 3 }

export const COACHING_PACK_PRICE = formatOfferPrice(PACK.price, '€')

/** Lien Stripe d'une session. Le carnet se réserve pendant l'appel découverte. */
const SESSION_PAYMENT_URL = 'https://buy.stripe.com/bJeaEP1L569m9wFgsb7ok0a'

export const COACHING_CALL_LABEL = 'Réserver un appel découverte'

export const buildCoachingPlans = (sessionPrice: string) => [
  {
    id: 'session',
    tone: 'blue',
    image: COACHING_IMAGES.session,
    title: 'Débloquer un point précis',
    price: sessionPrice,
    detail: '1 session d’1 h',
    lines: [
      'Tu viens avec une question ou un blocage',
      'On travaille directement dans ton espace Notion',
      'Tu choisis ta date juste après le paiement',
    ],
    cta: { label: 'Payer 1 session', href: SESSION_PAYMENT_URL },
  },
  {
    id: 'carnet',
    tone: 'lilac',
    image: COACHING_IMAGES.pack,
    title: 'Avancer dans la durée',
    price: COACHING_PACK_PRICE,
    detail: `${PACK.sessions} sessions, soit ${formatOfferPrice(PACK.price / PACK.sessions, '€')} la session`,
    lines: [
      `Tu places tes sessions à ton rythme, pendant ${PACK.months} mois`,
      'Entre deux, tu poses tes questions courtes par email',
      'Je te réponds sous 2 jours ouvrés',
    ],
    cta: { label: COACHING_CALL_LABEL, href: '#agenda' },
  },
]

export const COACHING_STEPS = [
  {
    title: 'Tu me dis ce qui coince',
    image: COACHING_IMAGES.question,
    text: 'Une question, un blocage ou un espace à revoir : on part de là où tu en es.',
  },
  {
    title: 'Tu choisis ta date',
    image: COACHING_IMAGES.date,
    text: 'Juste après le paiement, tu prends le créneau qui t’arrange.',
  },
  {
    title: 'On avance dans ton espace',
    image: COACHING_IMAGES.workspace,
    text: 'Pendant 1 h, on travaille directement dans ton Notion, sur tes vrais sujets.',
  },
]

/** formationPrice : « à partir de 1 000 € », absent si la formation n'est pas publiée. */
export const buildCoachingQuestions = (formationPrice?: string) => [
  {
    question: 'Une session ou un carnet : que choisir ?',
    answer:
      'Une session suffit souvent pour un point précis. Le carnet convient mieux si tu veux construire ou revoir ton espace petit à petit. L’appel découverte aide à choisir.',
  },
  ...(formationPrice
    ? [
        {
          question: 'Quelle différence avec la formation Notion ?',
          answer: `Le coaching part de tes questions du moment. La formation suit un programme complet de 7 h, ${formationPrice}.`,
        },
      ]
    : []),
  {
    question: 'Faut-il déjà connaître Notion ?',
    answer: 'Non. On part de là où tu en es.',
  },
  {
    question: 'Combien de temps ai-je pour utiliser mon carnet ?',
    answer: `Tu as ${PACK.months} mois pour utiliser tes ${PACK.sessions} sessions.`,
  },
]
