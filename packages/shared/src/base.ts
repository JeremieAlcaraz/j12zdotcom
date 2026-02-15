/**
 * Types de base composables
 *
 * Ces types techniques servent de briques pour construire
 * les entités du domaine. Ils n'ont pas de logique métier,
 * juste des propriétés communes.
 */

/**
 * Type pour les identifiants d'entités
 * Neutre (pas de "table:id" comme SurrealDB)
 */
export type EntityId = string

/**
 * Entité identifiable
 * Tout ce qui a un ID unique
 */
export type Identified = {
  id: EntityId
}

/**
 * Entité nommée
 * Tout ce qui a un nom
 */
export type Named = {
  name: string
}

/**
 * Entité avec timestamps
 * Tout ce qui track sa création/modification
 */
export type Timestamped = {
  createdAt: string
  updatedAt: string
}

/**
 * Entité soft-deletable (optionnel)
 * Pour les entités qu'on "marque supprimé" au lieu de vraiment supprimer
 */
export type SoftDeletable = {
  deletedAt?: string | null
}

/**
 * Helpers de composition courante
 */

/**
 * Entité de base standard
 * = ID + timestamps
 */
export type BaseEntity = Identified & Timestamped

/**
 * Entité nommée standard
 * = ID + name + timestamps
 */
export type NamedEntity = Identified & Named & Timestamped
