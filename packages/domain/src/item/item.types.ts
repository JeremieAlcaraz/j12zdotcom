/**
 * Item domain types
 *
 * Ces types représentent comment on PENSE l'objet Item dans le métier,
 * indépendamment de la base de données utilisée.
 */

import type { NamedEntity } from "@jeremie/shared/base"

/**
 * Item - Entité complète du domaine
 *
 * Utilise NamedEntity = Identified + Named + Timestamped
 * C'est la "forme canonique" de l'objet dans le code métier.
 */
export type Item = NamedEntity & {
  description?: string
  quantity: number
}

/**
 * CreateItemInput - Ce qu'on reçoit pour créer un Item
 *
 * Pas de id (généré par la DB)
 * Pas de timestamps (générés par la DB)
 * quantity est optionnel (default = 1 en DB)
 */
export type CreateItemInput = {
  name: string
  description?: string
  quantity?: number
}

/**
 * UpdateItemInput - Ce qu'on reçoit pour modifier un Item
 *
 * Tous les champs sont optionnels (partial update)
 * On ne peut pas modifier id ni timestamps
 */
export type UpdateItemInput = {
  name?: string
  description?: string
  quantity?: number
}
