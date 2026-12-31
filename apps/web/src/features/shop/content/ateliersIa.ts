import { FREE_TICKET } from './freeTicket'
import { WORKSHOP_IMAGES } from './shopLandingImages'

export const WORKSHOPS_HREF = '/accompagnement/ateliers-ia'

/**
 * Textes de /accompagnement/ateliers-ia : ateliers gratuits, sans tarif ni offre payante sur la page.
 * `date` : à remplir seulement quand l'événement existe dans le contenu du site ; sinon null.
 */
type Workshop = {
  id: string
  tone: string
  image: (typeof WORKSHOP_IMAGES)[keyof typeof WORKSHOP_IMAGES]
  situation: string
  title: string
  text: string
  outcome: string
  /** `slug` : fiche de l'événement dans /events. */
  date: { iso: string; label: string; slug: string } | null
}

export const WORKSHOPS: Workshop[] = [
  {
    id: 'debut',
    tone: 'pale',
    image: WORKSHOP_IMAGES.start,
    situation: 'Je n’ai jamais vraiment essayé',
    title: 'L’IA, par où commencer\u00a0?',
    text: 'On prend trois tâches de tous les jours\u00a0: répondre à un client, résumer un document, préparer un devis. On regarde où l’IA aide, et où elle invente.',
    outcome: 'Tu repars avec un premier usage à essayer dès le lendemain.',
    date: { iso: '2027-01-13T11:00:00+01:00', label: 'Mer. 13 janvier, 11\u00a0h', slug: 'ia-par-ou-commencer-janvier-2027' },
  },
  {
    id: 'assistant',
    tone: 'lilac',
    image: WORKSHOP_IMAGES.assistant,
    situation: 'Je lui réexplique tout à chaque fois',
    title: 'Ton premier assistant IA',
    text: 'On lui donne ton contexte, ton ton et un bon exemple. Puis on le teste ensemble sur une vraie demande.',
    outcome: 'Tu repars avec une première version de ton assistant.',
    date: { iso: '2027-02-10T11:00:00+01:00', label: 'Mer. 10 février, 11\u00a0h', slug: 'premier-assistant-ia-fevrier-2027' },
  },
  {
    id: 'agent',
    tone: 'learn',
    image: WORKSHOP_IMAGES.agent,
    situation: 'On me parle d’agents partout',
    title: 'Un agent IA, pour quoi faire\u00a0?',
    text: 'Je t’en montre un au travail. Il lit, il trie, il prépare. Et il attend mon accord avant d’envoyer.',
    outcome: 'Tu repars en sachant quoi confier, quoi vérifier, quoi garder.',
    date: { iso: '2027-03-10T11:00:00+01:00', label: 'Mer. 10 mars, 11\u00a0h', slug: 'agent-ia-pour-quoi-faire-mars-2027' },
  },
]

export const WORKSHOP_FACTS = ['Gratuit', '1\u00a0h', 'En ligne', 'Sans coder']

export const WORKSHOP_STEPS = [
  {
    title: `Tu reçois ton ${FREE_TICKET.name}`,
    text: 'Il est gratuit. Il arrive quand tu crées ton compte et te donne une place.',
  },
  { title: 'Tu choisis ton atelier', text: 'Tu reçois le lien de la visio après ton inscription.' },
  {
    title: 'On se retrouve en direct',
    text: 'Je montre, tu essaies, tu poses tes questions. Même celles que tu n’oses pas poser ailleurs.',
  },
]

export const PUBLIC_HELP = [
  { name: 'France Num', text: 'Le portail public du numérique pour les petites entreprises.', href: 'https://www.francenum.gouv.fr/' },
  { name: 'Bpifrance', text: 'Le conseil de la banque publique pour les PME.', href: 'https://conseil.bpifrance.fr/accelerez-ia' },
  { name: 'Osez l’IA', text: 'Le plan national pour aider les entreprises à se lancer.', href: 'https://www.entreprises.gouv.fr/osez-lia' },
]

/** `slug` : fiche de l'événement dans /events. */
export const PAST_WORKSHOPS: { when: string; title: string; slug: string; replay?: string }[] = [
  { when: '16 juillet 2026', title: 'Initiation Codex\u00a0: les bases', slug: 'initiation-codex-bases-juillet-2026' },
  { when: '25 janvier 2025', title: 'Débuter avec ChatGPT', slug: 'construis-ton-premier-assistant-ia-avec-chatgpt-les-bases' },
  {
    when: '14 décembre 2024, puis 11 janvier 2025',
    title: 'Capturer ses idées avec l’IA',
    slug: 'capturer-rapidement-categoriser-avec-l-ia-ses-idees-2025-01',
    replay: 'https://youtu.be/ORGG1AOTk2k',
  },
  {
    when: '7 décembre 2024, puis 18 janvier 2025',
    title: 'Écrire ses messages LinkedIn depuis Notion',
    slug: 'automatiser-la-redaction-de-dms-linkedin-depuis-notion-2025-01',
    replay: 'https://www.youtube.com/watch?v=d0ziJFMipL4',
  },
  {
    when: '30 novembre, puis 21 décembre 2024',
    title: 'Analyser les retours de ses clients avec l’IA',
    slug: 'automatiser-l-analyse-et-le-scoring-de-feedback-client-avec-2024-12',
    replay: 'https://youtu.be/aoEcCvl24eI',
  },
  {
    when: '29 octobre 2024',
    title: 'H-IA-loween\u00a0: Notion et l’IA',
    slug: 'h-ia-loween-liberons-les-fantomes-de-ta-productivite-avec',
    replay: 'https://www.youtube.com/watch?v=C-5RjjffCPM',
  },
]
