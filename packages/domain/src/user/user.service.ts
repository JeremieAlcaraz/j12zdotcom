/**
 * UserService - Business logic for Users
 *
 * Le service contient les RÈGLES MÉTIER :
 * - Validation des inputs (email valide, name non vide)
 * - Normalisation des données (lowercase email, trim)
 * - Logique business (unicité email, role par défaut)
 *
 * Il UTILISE le repository (via injection de dépendance)
 * mais ne sait PAS quelle DB est utilisée.
 */

import type { UserRepository } from "./user.repo"
import type { User, CreateUserInput, UpdateUserInput } from "./user.types"

/**
 * Dépendances requises par le service
 * (injection de dépendance)
 */
export type UserServiceDeps = {
  users: UserRepository
}

/**
 * Validation basique d'email
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Factory pour créer le service User
 *
 * @param deps - Les dépendances (repository)
 * @returns Le service avec toutes ses méthodes
 *
 * @example
 * ```ts
 * const userService = makeUserService({ users: surrealUserRepo })
 * const user = await userService.create({ name: "John", email: "john@example.com" })
 * ```
 */
export function makeUserService(deps: UserServiceDeps) {
  return {
    /**
     * Liste tous les users
     */
    async list(): Promise<User[]> {
      return deps.users.list()
    },

    /**
     * Récupère un user par ID
     * @param id - ID du user
     * @returns Le user ou null si inexistant
     */
    async getById(id: string): Promise<User | null> {
      if (!id?.trim()) {
        throw new Error("User ID is required")
      }
      return deps.users.getById(id)
    },

    /**
     * Récupère un user par email
     * @param email - Email du user
     * @returns Le user ou null si inexistant
     */
    async getByEmail(email: string): Promise<User | null> {
      if (!email?.trim()) {
        throw new Error("Email is required")
      }
      const normalizedEmail = email.trim().toLowerCase()
      return deps.users.getByEmail(normalizedEmail)
    },

    /**
     * Crée un nouvel user
     * @param input - Données pour créer le user
     * @returns Le user créé
     *
     * Règles métier :
     * - name est obligatoire et non vide
     * - email est obligatoire, valide, et unique
     * - email est normalisé (lowercase, trimmed)
     * - role par défaut = "user"
     */
    async create(input: CreateUserInput): Promise<User> {
      // Validation : name requis
      if (!input.name?.trim()) {
        throw new Error("User name is required and cannot be empty")
      }

      // Validation : email requis
      if (!input.email?.trim()) {
        throw new Error("Email is required and cannot be empty")
      }

      // Normalisation : lowercase + trim email
      const normalizedEmail = input.email.trim().toLowerCase()

      // Validation : format email
      if (!isValidEmail(normalizedEmail)) {
        throw new Error("Email format is invalid")
      }

      // Validation : email unique
      const existing = await deps.users.getByEmail(normalizedEmail)
      if (existing) {
        throw new Error(`Email "${normalizedEmail}" is already taken`)
      }

      // Normalisation
      const normalized: CreateUserInput = {
        name: input.name.trim(),
        email: normalizedEmail,
        role: input.role || "user", // default role
      }

      return deps.users.create(normalized)
    },

    /**
     * Met à jour un user existant
     * @param id - ID du user à modifier
     * @param patch - Champs à modifier
     * @returns Le user mis à jour
     *
     * Règles métier :
     * - Si name fourni, il doit être non vide
     * - Si email fourni, il doit être valide et unique
     */
    async update(id: string, patch: UpdateUserInput): Promise<User> {
      // Validation : id requis
      if (!id?.trim()) {
        throw new Error("User ID is required")
      }

      // Validation : name non vide si fourni
      if (patch.name !== undefined && !patch.name?.trim()) {
        throw new Error("User name cannot be empty")
      }

      // Validation + unicité email si fourni
      if (patch.email !== undefined) {
        const normalizedEmail = patch.email.trim().toLowerCase()

        if (!isValidEmail(normalizedEmail)) {
          throw new Error("Email format is invalid")
        }

        // Vérifier que l'email n'est pas déjà pris par un autre user
        const existing = await deps.users.getByEmail(normalizedEmail)
        if (existing && existing.id !== id) {
          throw new Error(`Email "${normalizedEmail}" is already taken`)
        }
      }

      // Normalisation
      const normalized: UpdateUserInput = {}
      if (patch.name !== undefined) {
        normalized.name = patch.name.trim()
      }
      if (patch.email !== undefined) {
        normalized.email = patch.email.trim().toLowerCase()
      }
      if (patch.role !== undefined) {
        normalized.role = patch.role
      }
      if (patch.image !== undefined) {
        normalized.image = patch.image === null ? null : patch.image.trim()
      }

      return deps.users.update(id, normalized)
    },

    /**
     * Supprime un user
     * @param id - ID du user à supprimer
     */
    async remove(id: string): Promise<void> {
      if (!id?.trim()) {
        throw new Error("User ID is required")
      }

      // Vérifier que le user existe avant de supprimer
      const existing = await deps.users.getById(id)
      if (!existing) {
        throw new Error(`User with id "${id}" not found`)
      }

      return deps.users.remove(id)
    },
  }
}

/**
 * Type du service User (inféré depuis la factory)
 * Utile pour typer le service dans d'autres parties du code
 */
export type UserService = ReturnType<typeof makeUserService>
