import type { FaqItem } from '@shared/ui/faq'
import type { EventLevel } from '../model/types'

export const EVENT_LEVEL_GUIDE_HREF = '/events/niveaux-et-prerequis'

export type EventLevelCopy = {
  label: string
  shortDescription: string
  detailDescription: string
}

export const EVENT_LEVEL_COPY: Record<EventLevel, EventLevelCopy> = {
  novice: {
    label: 'Novice',
    shortDescription: 'Aucun prérequis : l’atelier est guidé pas à pas.',
    detailDescription: 'Tu peux participer sans connaître l’outil ni le sujet. Chaque manipulation utile est expliquée et réalisée ensemble.',
  },
  beginner: {
    label: 'Débutant',
    shortDescription: 'Quelques manipulations élémentaires suffisent.',
    detailDescription: 'Tu sais ouvrir l’outil et utiliser ses fonctions les plus simples. Les notions nécessaires sont rappelées pendant l’atelier.',
  },
  intermediate: {
    label: 'Intermédiaire',
    shortDescription: 'Une pratique régulière de l’outil est recommandée.',
    detailDescription: 'Tu utilises déjà les fonctions principales avec une certaine autonomie et tu souhaites relier plusieurs méthodes ou fonctionnalités.',
  },
  advanced: {
    label: 'Avancé',
    shortDescription: 'Une bonne maîtrise des fonctionnalités de base est nécessaire.',
    detailDescription: 'Tu travailles déjà avec l’outil de manière autonome. L’atelier peut aborder des systèmes complexes sans reprendre toutes les bases.',
  },
}

export function getEventLevelCopy(level: EventLevel): EventLevelCopy {
  return EVENT_LEVEL_COPY[level]
}

export function getEventLevelAccessibilityLabel(level: EventLevel): string {
  const copy = getEventLevelCopy(level)
  return `Accessible dès le niveau ${copy.label}`
}

const KNOWN_PLAN_LABELS: Record<string, string> = {
  free: 'Gratuit',
  plus: 'Plus',
  business: 'Business',
  enterprise: 'Enterprise',
}

export function formatEventPlanLabel(plan: string): string {
  return KNOWN_PLAN_LABELS[plan] ?? plan
    .split('-')
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatAcceptedPlans(plans: string[]): string {
  const labels = plans.map(formatEventPlanLabel)
  if (labels.length <= 1) return labels[0] ?? ''
  return `${labels.slice(0, -1).join(', ')} ou ${labels.at(-1)}`
}

export const EVENT_LEVEL_FAQ_ITEMS: FaqItem[] = [
  ...Object.entries(EVENT_LEVEL_COPY).map(([level, copy]) => ({
    id: level,
    question: `Que signifie le niveau « ${copy.label} » ?`,
    answer: `${copy.shortDescription} ${copy.detailDescription}`,
  })),
  {
    id: 'paid-tools',
    question: 'Comment savoir si un outil ou un abonnement payant est nécessaire ?',
    answer: 'Lorsqu’un abonnement est indispensable pour pratiquer, la carte l’indique et la fiche de l’événement précise l’outil ainsi que les formules acceptées. En l’absence de badge payant, aucun abonnement payant n’est requis.',
  },
  {
    id: 'preparation',
    question: 'Dois-je préparer quelque chose avant un atelier ?',
    answer: 'Les éventuelles étapes de préparation sont affichées dans la section « Niveau et prérequis » de la fiche événement. Si aucune préparation n’est indiquée, tu peux simplement venir comme tu es.',
  },
]
