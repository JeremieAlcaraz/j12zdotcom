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

// Item domain
export type { Item, CreateItemInput, UpdateItemInput, ItemRepository } from "./item"
export { makeItemService, type ItemService, type ItemServiceDeps } from "./item"

// User domain
export type { User, CreateUserInput, UpdateUserInput, UserRepository } from "./user"
export { makeUserService, type UserService, type UserServiceDeps } from "./user"

// Product domain
export type { Product, ProductKind, UpsertProductInput, CreateProductInput, UpdateProductInput, ProductRepository } from "./product"
export { makeProductService, type ProductService, type ProductServiceDeps } from "./product"

// Article domain
export type { Article, CreateArticleInput, UpdateArticleInput, ArticleRepository } from "./article"
export { makeArticleService, type ArticleService, type ArticleServiceDeps } from "./article"

// Order domain
export type { Order, CreateOrderInput, OrderPaymentStatus, OrderRepository } from "./order"
export { makeOrderService, type OrderService, type OrderServiceDeps } from "./order"

// Auth (RBAC)
export * from "./auth"
