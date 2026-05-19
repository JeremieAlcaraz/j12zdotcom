/**
 * User domain types
 *
 * Ces types représentent comment on PENSE l'objet User dans le métier,
 * indépendamment de la base de données utilisée.
 */

import type { NamedEntity } from "@jeremie/shared/base"

/**
 * User - Entité complète du domaine
 *
 * Utilise NamedEntity = Identified + Named + Timestamped
 * name = username ou displayName de l'utilisateur
 */
export type User = NamedEntity & {
  email: string
  role: "user" | "moderator" | "admin"
  image?: string | null
}

/**
 * CreateUserInput - Ce qu'on reçoit pour créer un User
 *
 * Pas de id (généré par la DB)
 * Pas de timestamps (générés par la DB)
 * role est optionnel (default = "user")
 */
export type CreateUserInput = {
  name: string
  email: string
  role?: "user" | "moderator" | "admin"
}

/**
 * UpdateUserInput - Ce qu'on reçoit pour modifier un User
 *
 * Tous les champs sont optionnels (partial update)
 * On ne peut pas modifier id ni timestamps
 */
export type UpdateUserInput = {
  name?: string
  email?: string
  role?: "user" | "moderator" | "admin"
  image?: string | null
}
