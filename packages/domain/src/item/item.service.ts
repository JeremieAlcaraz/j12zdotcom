/**
 * ItemService - Business logic for Items
 *
 * Le service contient les RÈGLES MÉTIER :
 * - Validation des inputs
 * - Normalisation des données
 * - Logique business
 *
 * Il UTILISE le repository (via injection de dépendance)
 * mais ne sait PAS quelle DB est utilisée.
 */

import type { ItemRepository } from "./item.repo"
import type { Item, CreateItemInput, UpdateItemInput } from "./item.types"

/**
 * Dépendances requises par le service
 * (injection de dépendance)
 */
export type ItemServiceDeps = {
  items: ItemRepository
}

/**
 * Factory pour créer le service Item
 *
 * @param deps - Les dépendances (repository)
 * @returns Le service avec toutes ses méthodes
 *
 * @example
 * ```ts
 * const itemService = makeItemService({ items: surrealItemRepo })
 * const item = await itemService.create({ name: "MacBook Pro" })
 * ```
 */
export function makeItemService(deps: ItemServiceDeps) {
  return {
    /**
     * Liste tous les items
     */
    async list(): Promise<Item[]> {
      return deps.items.list()
    },

    /**
     * Récupère un item par ID
     * @param id - ID de l'item
     * @returns L'item ou null si inexistant
     */
    async getById(id: string): Promise<Item | null> {
      if (!id?.trim()) {
        throw new Error("Item ID is required")
      }
      return deps.items.getById(id)
    },

    /**
     * Crée un nouvel item
     * @param input - Données pour créer l'item
     * @returns L'item créé
     *
     * Règles métier :
     * - name est obligatoire et non vide
     * - name est trimmed (pas d'espaces avant/après)
     * - quantity doit être >= 1 si fourni
     */
    async create(input: CreateItemInput): Promise<Item> {
      // Validation : name requis
      if (!input.name?.trim()) {
        throw new Error("Item name is required and cannot be empty")
      }

      // Validation : quantity >= 1 si fourni
      if (input.quantity !== undefined && input.quantity < 1) {
        throw new Error("Item quantity must be at least 1")
      }

      // Normalisation : trim le name
      const normalized: CreateItemInput = {
        ...input,
        name: input.name.trim(),
        description: input.description?.trim() || undefined,
      }

      return deps.items.create(normalized)
    },

    /**
     * Met à jour un item existant
     * @param id - ID de l'item à modifier
     * @param patch - Champs à modifier
     * @returns L'item mis à jour
     *
     * Règles métier :
     * - Si name fourni, il doit être non vide
     * - Si quantity fourni, il doit être >= 1
     */
    async update(id: string, patch: UpdateItemInput): Promise<Item> {
      // Validation : id requis
      if (!id?.trim()) {
        throw new Error("Item ID is required")
      }

      // Validation : name non vide si fourni
      if (patch.name !== undefined && !patch.name?.trim()) {
        throw new Error("Item name cannot be empty")
      }

      // Validation : quantity >= 1 si fourni
      if (patch.quantity !== undefined && patch.quantity < 1) {
        throw new Error("Item quantity must be at least 1")
      }

      // Normalisation
      const normalized: UpdateItemInput = {}
      if (patch.name !== undefined) {
        normalized.name = patch.name.trim()
      }
      if (patch.description !== undefined) {
        normalized.description = patch.description?.trim() || undefined
      }
      if (patch.quantity !== undefined) {
        normalized.quantity = patch.quantity
      }

      return deps.items.update(id, normalized)
    },

    /**
     * Supprime un item
     * @param id - ID de l'item à supprimer
     */
    async remove(id: string): Promise<void> {
      if (!id?.trim()) {
        throw new Error("Item ID is required")
      }

      // Vérifier que l'item existe avant de supprimer
      const existing = await deps.items.getById(id)
      if (!existing) {
        throw new Error(`Item with id "${id}" not found`)
      }

      return deps.items.remove(id)
    },
  }
}

/**
 * Type du service Item (inféré depuis la factory)
 * Utile pour typer le service dans d'autres parties du code
 */
export type ItemService = ReturnType<typeof makeItemService>
