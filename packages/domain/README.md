# @jeremie/domain

**Business logic layer** - DB-agnostic domain models, contracts, and services.

## Principe

👉 ADR vocabulaire canonique (Content + kind): `_docs/ADR-CONTENT-VOCABULARY.md`

Ce package contient le **cœur métier** de l'application :
- Types du domaine (comment on **pense** les objets métier)
- Interfaces des repositories (le **contrat** de ce qu'on peut faire)
- Services métier (les **règles** business)

**Important :** Ce package ne dépend d'**aucune DB** (ni SurrealDB, ni Postgres).
Il définit des **contrats** que les adapters DB implémentent.

## Domaines disponibles

| Domaine             | Types principaux                                      | Règles métier                              |
|---------------------|-------------------------------------------------------|--------------------------------------------|
| `user`              | User, CreateUserInput, UpdateUserInput                | Email unique, format validation            |
| `offer` (canonique)| Offer, OfferKind, UpsertOfferInput                    | Price >= 0, branché sur content(kind=offer)|
| `product` (legacy) | Product, ProductKind, UpsertProductInput              | Alias de compatibilité vers offer           |
| `article`           | Article, CreateArticleInput, UpdateArticleInput       | Slug auto-generated, unique                |
| `order`             | Order, CreateOrderInput, OrderPaymentStatus           | Statut paiement strict                     |
| `event`             | EventRegistration, ScheduledReminder, UserEventLog    | Capacité, inscriptions, reminders          |
| `comment`           | CommentRecord, CommentStatus, CommentTargetType       | Modération manuelle (pending/approved)     |
| `content`           | ContentRecord, ContentKind, EditorialStatus, LifecycleStatus | Read model unifié article/offer/event |
| `auth`              | Rôles RBAC                                            | Contrôle d'accès                           |

## Structure

```
src/
  user/
    user.types.ts      # User + email + role
    user.repo.ts       # UserRepository + getByEmail()
    user.service.ts    # Validation email, unicité
    index.ts
  offer/
    offer.types.ts     # Offer + priceCents + sku
    offer.repo.ts      # OfferRepository
    offer.service.ts   # Validation prix
    index.ts
  product/
    product.types.ts   # Legacy alias (compat)
    product.repo.ts    # Legacy alias (compat)
    product.service.ts # Legacy alias (compat)
    index.ts
  article/
    article.types.ts   # Article + title + slug + status
    article.repo.ts    # ArticleRepository + getBySlug()
    article.service.ts # Auto-slug, validation
    index.ts
  order/
    order.types.ts     # Order + OrderPaymentStatus
    order.repo.ts      # OrderRepository
    order.service.ts   # Règles statut paiement
    index.ts
  event/
    event.types.ts     # EventRegistration, UserEventLog, ScheduledReminder
    event.repo.ts      # EventRegistrationRepository, UserEventLogRepository
    index.ts
  comment/
    comment.types.ts   # CommentRecord, CommentStatus, CommentTargetType
    comment.repo.ts    # CommentRepository
    index.ts
  content/
    content.types.ts   # ContentRecord (read model unifié)
    content.repo.ts    # ContentRepository
    index.ts
  auth/
    index.ts           # Rôles RBAC
```

## Exemple : User

### Types (user.types.ts)

```ts
export type User = {
  id: string
  email: string
  name: string
  role: "user" | "admin"
  createdAt: string
  updatedAt: string
}

export type CreateUserInput = {
  email: string
  name: string
  role?: "user" | "admin"
}
```

### Interface Repository (user.repo.ts)

```ts
export interface UserRepository {
  list(): Promise<User[]>
  getById(id: string): Promise<User | null>
  getByEmail(email: string): Promise<User | null>
  create(input: CreateUserInput): Promise<User>
  update(id: string, patch: UpdateUserInput): Promise<User>
  remove(id: string): Promise<void>
}
```

### Service (user.service.ts)

```ts
export function makeUserService(deps: { users: UserRepository }) {
  return {
    async create(input: CreateUserInput) {
      const existing = await deps.users.getByEmail(input.email)
      if (existing) throw new Error("email already in use")
      return deps.users.create(input)
    }
  }
}
```

## Usage

```ts
import { makeUserService, type UserRepository } from "@jeremie/domain"

// Injecte l'implémentation DB (définie ailleurs)
const service = makeUserService({ users: surrealUserRepo })

// Utilise le service
const user = await service.create({ email: "test@example.com", name: "Test" })
```

## Pourquoi c'est DB-agnostic ?

- **Types** : pas de `record<table>`, pas de `table:id`, juste des strings/numbers
- **Interfaces** : juste des signatures, pas d'implémentation
- **Services** : appellent les interfaces, pas la DB directement

Si tu passes de SurrealDB à Postgres demain :
- ✅ `packages/domain` **ne bouge pas**
- ✅ `packages/db/postgres` implémente les mêmes interfaces
- ✅ Routes/services continuent de marcher
