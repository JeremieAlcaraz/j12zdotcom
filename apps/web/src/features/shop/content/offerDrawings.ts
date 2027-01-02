import type { PageTone } from '@shared/types/pageTone'
import { COACHING_IMAGES, COMMUNICATION_IMAGES, LANDING_DOOR_IMAGES } from './shopLandingImages'
import { TICKET_VIOLET_IMAGES } from './ticketViolet'

/** Dessins des offres dans la recherche, par slug. Une offre absente d'ici garde sa couverture. */
export const OFFER_DRAWINGS: Record<string, { src: string; tone: PageTone }> = {
  'coaching-notion': { src: COACHING_IMAGES.session.src, tone: 'blue' },
  'formation-notion': { src: LANDING_DOOR_IMAGES.learn.src, tone: 'blue' },
  'integration-notion': { src: LANDING_DOOR_IMAGES.delegate.src, tone: 'blue' },
  'formation-communication-ia': { src: COMMUNICATION_IMAGES.kit.src, tone: 'lilac' },
  'ticket-violet': { src: TICKET_VIOLET_IMAGES.hero.src, tone: 'lilac' },
}
