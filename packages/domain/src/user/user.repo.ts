/**
 * UserRepository interface
 *
 * Le CONTRAT stable que toute implémentation de stockage User doit respecter.
 * Que ce soit SurrealDB, Postgres, MongoDB, ou même un mock en mémoire.
 *
 * Principe clé : cette interface ne sait RIEN de la DB utilisée.
 * Elle manipule uniquement les types du domaine (User, CreateUserInput).
 */

import type { User, CreateUserInput, UpdateUserInput } from "./user.types"

/**
 * Repository pour gérer les Users
 *
 * Toutes les méthodes retournent des types domaine (User),
 * jamais des types DB (SurrealUserRow, PostgresUserRow, etc.)
 */
export interface UserRepository {
  /**
   * Liste tous les users
   */
  list(): Promise<User[]>

  /**
   * Récupère un user par son ID
   * @param id - ID du user (forme domaine, ex: "abc123", pas "user:abc123")
   * @returns Le user trouvé, ou null si inexistant
   */
  getById(id: string): Promise<User | null>

  /**
   * Récupère plusieurs users par leurs IDs en une seule query
   * @param ids - Liste d'IDs domaine (ex: ["abc", "def"])
   * @returns Les users trouvés (peut être < ids.length si certains n'existent pas)
   */
  getByIds(ids: string[]): Promise<User[]>

  /**
   * Récupère un user par son email
   * @param email - Email du user
   * @returns Le user trouvé, ou null si inexistant
   */
  getByEmail(email: string): Promise<User | null>

  /**
   * Crée un nouvel user
   * @param input - Données pour créer le user (sans id, sans timestamps)
   * @returns Le user créé (avec id et timestamps générés par la DB)
   */
  create(input: CreateUserInput): Promise<User>

  /**
   * Met à jour un user existant
   * @param id - ID du user à modifier
   * @param patch - Champs à modifier (partial update)
   * @returns Le user mis à jour
   */
  update(id: string, patch: UpdateUserInput): Promise<User>

  /**
   * Supprime un user
   * @param id - ID du user à supprimer
   */
  remove(id: string): Promise<void>
}
