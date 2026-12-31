import type { PageTone } from '@shared/types/pageTone'

/**
 * Contenu dessiné d'une fiche atelier, par événement : la démo, les étapes et ce qu'on emporte.
 * Un événement absent d'ici garde le billet, ses étapes numérotées et son texte complet.
 */
export interface WorkshopExample {
  tab: string
  before: { title: string; lines: string[] }
  after: { title: string; lines: string[]; highlight: string }
}

export interface WorkshopStep {
  title?: string
  text: string
  image: string
  tone: PageTone
}

export interface WorkshopPage {
  takeaway: string
  /** Sous les outils demandés : ce que Jérémie montre en plus. */
  toolNote?: string
  demoTitle: string
  /** Ce que dit Jérémie de la phrase surlignée. */
  demoRemark: string
  examples: WorkshopExample[]
  steps: WorkshopStep[]
}

const pages = '/covers/pages'
const scenes = '/covers/shop/soft-offers'

const TONES: PageTone[] = ['lilac', 'blue', 'sun']
const AUTOMATION_SCENES = ['etape-dessiner', 'etape-automatiser', 'etape-transmettre']
const AI_SCENES = ['ia-pratiquer', 'ia-construire', 'ia-comprendre']
const NOTION_SCENES = ['etape-diagnostiquer', 'etape-installer', 'formation-douceur']

/** Dessine les trois étapes d'un événement qui n'a pas de contenu dédié, selon son thème. */
export function illustrateSteps(steps: string[], themes: string[] = []): WorkshopStep[] | null {
  if (steps.length !== 3) return null
  const names = themes.includes('automatisation') ? AUTOMATION_SCENES : themes.includes('ai') ? AI_SCENES : NOTION_SCENES
  return steps.map((text, index) => ({
    text: text.replace(/ ([?!:;])/g, '\u00a0$1'),
    image: `${scenes}/${names[index]}.svg`,
    tone: TONES[index]!,
  }))
}

export const WORKSHOP_PAGES: Record<string, WorkshopPage> = {
  'ia-par-ou-commencer-janvier-2027': {
    takeaway: 'Tu repars avec un premier usage à essayer dès le lendemain.',
    toolNote: 'Utile si tu veux essayer en même temps que moi. Je te montre aussi d’autres outils, comme Claude.',
    demoTitle: 'Regarde ce qu’on essaie',
    demoRemark: 'Ça, elle l’a inventé\u00a0!',
    examples: [
      {
        tab: 'Répondre à un client',
        before: {
          title: 'Le message du client',
          lines: ['Bonjour, je cherche quelqu’un pour des photos de mon atelier.', 'Vous êtes disponible jeudi\u00a0?'],
        },
        after: {
          title: 'La réponse de l’IA',
          lines: ['Bonjour, merci pour votre message\u00a0!', 'Oui, je suis disponible jeudi pour les photos de votre atelier.'],
          highlight: 'Et le déplacement est offert.',
        },
      },
      {
        tab: 'Résumer un document',
        before: {
          title: 'Tes notes de réunion',
          lines: ['Paul envoie les photos lundi. Léa relit le texte mercredi.', 'Budget à revoir ensemble.'],
        },
        after: {
          title: 'Le résumé de l’IA',
          lines: ['Lundi\u00a0: Paul envoie les photos.', 'Mercredi\u00a0: Léa relit le texte.'],
          highlight: 'Le budget est validé.',
        },
      },
      {
        tab: 'Préparer un devis',
        before: { title: 'Tes notes', lines: ['Séance photo, une demi-journée.', 'Dix images retouchées. Prix à décider.'] },
        after: {
          title: 'Le devis de l’IA',
          lines: ['Séance photo d’une demi-journée.', 'Dix images retouchées.'],
          highlight: 'Total\u00a0: 450\u00a0€.',
        },
      },
    ],
    steps: [
      { title: 'On essaie', text: 'Les trois tâches en direct, à ton rythme.', image: `${pages}/atelier-essai.svg`, tone: 'lilac' },
      { title: 'On repère', text: 'Les moments où l’IA aide, et ceux où elle invente.', image: `${pages}/atelier-erreur.svg`, tone: 'blue' },
      { title: 'On protège', text: 'Tu vois quelles informations ne pas lui confier.', image: `${pages}/atelier-secret.svg`, tone: 'sun' },
    ],
  },
  'premier-assistant-ia-fevrier-2027': {
    takeaway: 'Tu repars avec une première version de ton assistant.',
    demoTitle: 'Regarde la différence',
    demoRemark: 'Là, ça te ressemble\u00a0!',
    examples: [
      {
        tab: 'Répondre à un client',
        before: {
          title: 'Sans ton contexte',
          lines: ['Madame, Monsieur,', 'Nous accusons réception de votre demande et reviendrons vers vous.'],
        },
        after: {
          title: 'Avec ton assistant',
          lines: ['Bonjour Léa, merci pour ton message\u00a0!', 'Je regarde tes dates.'],
          highlight: 'Je te réponds demain matin.',
        },
      },
      {
        tab: 'Relancer un devis',
        before: { title: 'Sans ton contexte', lines: ['Sauf erreur de notre part, votre devis demeure sans réponse.'] },
        after: {
          title: 'Avec ton assistant',
          lines: ['Bonjour Paul, as-tu pu regarder le devis\u00a0?'],
          highlight: 'Je peux l’ajuster si tu veux.',
        },
      },
      {
        tab: 'Annoncer une nouveauté',
        before: {
          title: 'Sans ton contexte',
          lines: ['Nous avons le plaisir de vous informer du lancement d’une nouvelle offre.'],
        },
        after: {
          title: 'Avec ton assistant',
          lines: ['Du nouveau à l’atelier\u00a0: des cours de poterie, le samedi matin.'],
          highlight: 'On te garde un tablier\u00a0?',
        },
      },
    ],
    steps: [
      { title: 'On se présente', text: 'Tu écris ton activité et ton ton, en quelques phrases simples.', image: `${scenes}/ia-pratiquer.svg`, tone: 'lilac' },
      { title: 'On montre', text: 'Tu ajoutes un bon exemple pour guider l’assistant.', image: `${scenes}/ia-comprendre.svg`, tone: 'blue' },
      { title: 'On teste', text: 'Tu essaies une vraie demande, puis on corrige ce qui cloche.', image: `${scenes}/ia-tester.svg`, tone: 'sun' },
    ],
  },
  'agent-ia-pour-quoi-faire-mars-2027': {
    takeaway: 'Tu repars en sachant quoi confier, quoi vérifier et quoi garder.',
    demoTitle: 'Regarde un agent au travail',
    demoRemark: 'Là, il attend ton accord\u00a0!',
    examples: [
      {
        tab: 'Il lit',
        before: { title: 'Le message reçu', lines: ['Bonjour, je voudrais déplacer mon rendez-vous de jeudi.'] },
        after: {
          title: 'Ce que fait l’agent',
          lines: ['Demande de report.', 'Rendez-vous trouvé\u00a0: jeudi, 14\u00a0h.'],
          highlight: 'Je ne change rien sans toi.',
        },
      },
      {
        tab: 'Il trie',
        before: { title: 'Ta boîte ce matin', lines: ['Douze nouveaux messages.'] },
        after: {
          title: 'Ce que fait l’agent',
          lines: ['Trois demandes de clients, deux factures et sept lettres d’information.'],
          highlight: 'Je ne supprime rien sans toi.',
        },
      },
      {
        tab: 'Il prépare',
        before: { title: 'Le message reçu', lines: ['Vendredi à 10\u00a0h, c’est possible\u00a0?'] },
        after: {
          title: 'Ce que fait l’agent',
          lines: ['Réponse prête\u00a0:', 'Bonjour, c’est possible vendredi à 10\u00a0h.'],
          highlight: 'Est-ce que je l’envoie\u00a0?',
        },
      },
    ],
    steps: [
      { title: 'On regarde', text: 'Un agent lit, trie et prépare une réponse devant toi.', image: `${scenes}/ia-construire.svg`, tone: 'lilac' },
      { title: 'On repère', text: 'L’étape où il s’arrête pour demander un accord.', image: `${scenes}/ia-duo.svg`, tone: 'blue' },
      { title: 'On choisit', text: 'Une tâche de ton quotidien à confier, et une à garder.', image: `${pages}/atelier-secret.svg`, tone: 'sun' },
    ],
  },
}
