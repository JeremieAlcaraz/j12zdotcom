/**
 * @jeremie/domain - Business logic layer (DB-agnostic)
 *
 * Ce package contient:
 * - Types du domaine (Item, User, Product, Article)
 * - Interfaces des repositories (contrats stables)
 * - Services métier (règles business)
 *
 * Principe: ce package ne dépend d'AUCUNE implémentation DB.
 * Il définit des contrats que les adapters (packages/db) implémentent.
 */

// Re-exports will be added as we build the domain
export {}
