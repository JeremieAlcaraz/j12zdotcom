/**
 * Product domain types — Shop edition
 *
 * Modèle enrichi pour le shop Jérémie Alcaraz.
 * Couvre produits digitaux (templates, prompts, musiques) et services (formations, coachings).
 * Conçu pour être synchronisé depuis Notion via just sync-notion.
 */

export type ProductKind = "product" | "service"

export type Product = {
  /** SurrealDB record id — format `product:{slug}` */
  id: string
  /** Slug URL, aussi utilisé comme record ID suffix */
  slug: string
  /** Titre affiché */
  name: string
  /** product | service */
  type: ProductKind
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

/**
 * Input pour créer ou mettre à jour un produit (upsert par slug).
 * Utilisé par le script de sync Notion et les éventuels endpoints d'admin.
 */
export type UpsertProductInput = {
  slug: string
  name: string
  type: ProductKind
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

/** Alias pour la compatibilité avec l'interface existante */
export type CreateProductInput = UpsertProductInput

export type UpdateProductInput = Partial<Omit<UpsertProductInput, "slug">>
