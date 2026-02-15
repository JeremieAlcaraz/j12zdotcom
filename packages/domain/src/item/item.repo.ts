/**
 * ItemRepository interface
 *
 * Le CONTRAT stable que toute implémentation de stockage Item doit respecter.
 * Que ce soit SurrealDB, Postgres, MongoDB, ou même un mock en mémoire.
 *
 * Principe clé : cette interface ne sait RIEN de la DB utilisée.
 * Elle manipule uniquement les types du domaine (Item, CreateItemInput).
 */

import type { Item, CreateItemInput, UpdateItemInput } from "./item.types"

/**
 * Repository pour gérer les Items
 *
 * Toutes les méthodes retournent des types domaine (Item),
 * jamais des types DB (SurrealItemRow, PostgresItemRow, etc.)
 */
export interface ItemRepository {
  /**
   * Liste tous les items
   */
  list(): Promise<Item[]>

  /**
   * Récupère un item par son ID
   * @param id - ID de l'item (forme domaine, ex: "abc123", pas "item:abc123")
   * @returns L'item trouvé, ou null si inexistant
   */
  getById(id: string): Promise<Item | null>

  /**
   * Crée un nouvel item
   * @param input - Données pour créer l'item (sans id, sans timestamps)
   * @returns L'item créé (avec id et timestamps générés par la DB)
   */
  create(input: CreateItemInput): Promise<Item>

  /**
   * Met à jour un item existant
   * @param id - ID de l'item à modifier
   * @param patch - Champs à modifier (partial update)
   * @returns L'item mis à jour
   */
  update(id: string, patch: UpdateItemInput): Promise<Item>

  /**
   * Supprime un item
   * @param id - ID de l'item à supprimer
   */
  remove(id: string): Promise<void>
}
