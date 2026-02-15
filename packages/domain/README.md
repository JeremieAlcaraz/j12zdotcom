# @jeremie/domain

**Business logic layer** - DB-agnostic domain models, contracts, and services.

## Principe

Ce package contient le **cœur métier** de l'application :
- Types du domaine (comment on **pense** les objets métier)
- Interfaces des repositories (le **contrat** de ce qu'on peut faire)
- Services métier (les **règles** business)

**Important :** Ce package ne dépend d'**aucune DB** (ni SurrealDB, ni Postgres).
Il définit des **contrats** que les adapters DB implémentent.

## Structure

```
src/
  item/
    item.types.ts      # Types Item, CreateItemInput
    item.repo.ts       # interface ItemRepository (contrat)
    item.service.ts    # Règles métier
    index.ts           # Exports publics
  user/
    ...                # Même pattern
  product/
    ...
  article/
    ...
```

## Exemple : Item

### Types (item.types.ts)

```ts
// Forme domaine propre
export type Item = {
  id: string
  name: string
  description?: string
  quantity: number
  createdAt: string
  updatedAt: string
}

// Ce qu'on reçoit pour créer
export type CreateItemInput = {
  name: string
  description?: string
  quantity?: number
}
```

### Interface Repository (item.repo.ts)

```ts
// Contrat stable (ne change jamais)
export interface ItemRepository {
  list(): Promise<Item[]>
  getById(id: string): Promise<Item | null>
  create(input: CreateItemInput): Promise<Item>
  update(id: string, patch: Partial<CreateItemInput>): Promise<Item>
  remove(id: string): Promise<void>
}
```

### Service (item.service.ts)

```ts
// Règles métier
export function makeItemService(deps: { items: ItemRepository }) {
  return {
    async create(input: CreateItemInput) {
      if (!input.name?.trim()) throw new Error("name required")
      return deps.items.create({ ...input, name: input.name.trim() })
    }
  }
}
```

## Usage

```ts
import { makeItemService, type ItemRepository } from "@jeremie/domain/item"

// Injecte l'implémentation DB (définie ailleurs)
const service = makeItemService({ items: surrealItemRepo })

// Utilise le service
const item = await service.create({ name: "test" })
```

## Pourquoi c'est DB-agnostic ?

- **Types** : pas de `record<table>`, pas de `table:id`, juste des strings/numbers
- **Interfaces** : juste des signatures, pas d'implémentation
- **Services** : appellent les interfaces, pas la DB directement

Si tu passes de SurrealDB à Postgres demain :
- ✅ `packages/domain` **ne bouge pas**
- ✅ `packages/db/postgres` implémente les mêmes interfaces
- ✅ Routes/services continuent de marcher
