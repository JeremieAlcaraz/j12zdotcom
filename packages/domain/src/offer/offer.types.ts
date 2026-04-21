/**
 * Offer domain types — canonical commerce model
 */

export type OfferKind = "product" | "service"

export type Offer = {
  /** SurrealDB record id */
  id: string
  /** Slug URL, aussi utilisé comme suffixe d'identifiant */
  slug: string
  /** Titre affiché */
  name: string
  /** product | service */
  type: OfferKind
  /** Sous-type produit : templates-notion | musiques | prompts | divers */
  productType?: string
  /** Sous-type service : formation | coaching | ateliers */
  serviceType?: string
  /** Catégories : notion | automatisation | ai | sante | prendre-soin */
  categories: string[]
  /** Prix en centimes */
  priceCents: number
  /** Modificateur de prix affiché : 'from' = "À partir de" */
  priceType?: "from"
  /** Code ISO de devise : eur | usd | gbp */
  currency: string
  /** Description courte */
  description?: string
  /** Résumé une ligne (pour les cards) */
  summary?: string
  /** URL de l'image de couverture */
  cover?: string
  /** URLs de la galerie */
  gallery: string[]
  /** Label du bouton CTA */
  ctaLabel?: string
  /** URL de redirection (ex: Calendly pour les services) */
  ctaUrl?: string
  /** Badge "Nouveau" dans la liste */
  isNew: boolean
  /** Masqué dans le shop si true */
  draft: boolean
  /** ID de la page Notion correspondante (pour la sync) */
  notionId?: string
  createdAt: string
  updatedAt: string
}

export type UpsertOfferInput = {
  slug: string
  name: string
  type: OfferKind
  productType?: string
  serviceType?: string
  categories?: string[]
  priceCents: number
  priceType?: "from"
  currency?: string
  description?: string
  summary?: string
  cover?: string
  gallery?: string[]
  ctaLabel?: string
  ctaUrl?: string
  isNew?: boolean
  draft?: boolean
  notionId?: string
}

export type CreateOfferInput = UpsertOfferInput

export type UpdateOfferInput = Partial<Omit<UpsertOfferInput, "slug">>
