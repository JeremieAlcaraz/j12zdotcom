import type { ShopCoverTypology } from '../types/shop-cover'

export type ShopOfferDraft = {
  slug: string
  title: string
  typology: ShopCoverTypology
  requiredAssets: string
  visibilityPriority: 'public_now' | 'draft_later'
}

export const SHOP_OFFERS: ShopOfferDraft[] = [
  {
    slug: 'atelier-sur-mesure',
    title: 'Atelier sur-mesure',
    typology: 'service-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'coaching-notion',
    title: 'Coaching Notion',
    typology: 'service-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'coaching-numerique',
    title: 'Coaching Numerique',
    typology: 'service-déclaratif',
    requiredAssets: 'cover|gallery_1|gallery_2|hero_declarative',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'formation-clarte-numerique',
    title: 'Formation Clarte Numerique',
    typology: 'service-déclaratif',
    requiredAssets: 'cover|gallery_1|gallery_2|hero_declarative|calendar_block_visual',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'formation-notion',
    title: 'Formation Notion',
    typology: 'service-déclaratif',
    requiredAssets: 'cover|gallery_1|gallery_2|hero_declarative|calendar_block_visual',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'template-crm-notion',
    title: 'Template CRM Starter',
    typology: 'produit-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'template-second-cerveau',
    title: 'Template Second Cerveau',
    typology: 'produit-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'template-suivi-projets',
    title: 'Template Suivi Projets',
    typology: 'produit-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'ticket-violet',
    title: 'Ticket Violet',
    typology: 'ticket-déclaratif',
    requiredAssets: 'cover|gallery_1|hero_declarative',
    visibilityPriority: 'public_now',
  },
  {
    slug: 'coaching-clarte',
    title: 'Coaching Clarte',
    typology: 'service-standard',
    requiredAssets: 'cover|gallery_1|gallery_2',
    visibilityPriority: 'draft_later',
  },
  {
    slug: 'formation-automatisation-douce',
    title: 'Formation Automatisation Douce',
    typology: 'service-déclaratif',
    requiredAssets: 'cover|gallery_1|gallery_2|hero_declarative|calendar_block_visual',
    visibilityPriority: 'draft_later',
  },
]
