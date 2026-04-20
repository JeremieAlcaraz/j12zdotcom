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

// Content domain (read model)
export type {
  ContentRecord,
  ContentKind,
  EditorialStatus,
  LifecycleStatus,
  UpsertContentInput,
} from "./content"
export {
  ContentUpsertSchema,
  ArticleContentSchema,
  OfferContentSchema,
  EventContentSchema,
  EditorialStatusSchema,
  LifecycleStatusSchema,
} from "./content"

// User domain
export type { User, CreateUserInput, UpdateUserInput, UserRepository } from "./user"
export { makeUserService, type UserService, type UserServiceDeps, UserCreateSchema, UserUpdateSchema } from "./user"

// Offer domain (canonical commerce naming)
export type { Offer, OfferKind, UpsertOfferInput, CreateOfferInput, UpdateOfferInput, OfferRepository } from "./offer"
export { makeOfferService, type OfferService, type OfferServiceDeps } from "./offer"

// Product domain (legacy compatibility, deprecated in favor of Offer*)
export type { Product, ProductKind, UpsertProductInput, CreateProductInput, UpdateProductInput, ProductRepository } from "./product"
export { makeProductService, type ProductService, type ProductServiceDeps, ProductCreateSchema, ProductUpdateSchema } from "./product"

// Article domain
export type { Article, CreateArticleInput, UpdateArticleInput, ArticleRepository } from "./article"
export { makeArticleService, type ArticleService, type ArticleServiceDeps, ArticleCreateSchema, ArticleUpdateSchema } from "./article"

// Order domain
export type { Order, CreateOrderInput, OrderPaymentStatus, OrderRepository } from "./order"
export { makeOrderService, type OrderService, type OrderServiceDeps } from "./order"

// Event domain
export type { EventRegistration, CreateEventRegistrationInput, EventRegistrationStatus, ScheduledReminder, ScheduledReminderKind, ScheduledReminderStatus, EventRegistrationRepository, UserEventLog, UserEventAction, AppendUserEventLogInput, UserEventLogRepository } from "./event"

// Comment domain
export type {
  CommentRecord,
  CommentStatus,
  CommentTargetType,
  CreateCommentInput,
  ModerateCommentInput,
  CommentRepository,
} from "./comment"

// Ticket domain
export type { TicketWallet, CreateTicketWalletInput, TicketWalletRepository, ConsumeTicketSource, ConsumeTicketResult } from "./ticket"

// Auth (RBAC)
export * from "./auth"

// Testimonial domain
export type {
  Testimonial,
  TestimonialOfferType,
  TestimonialStatus,
  TestimonialRepository,
  CreateTestimonialInput,
  ModerateTestimonialInput,
} from "./testimonial"


// Coins domain (Love Coins wallet + ledger)
export type { CoinWallet, LoveCoinLedgerEntry, CoinTransactionType, CreditCoinsInput, DebitCoinsInput, CoinWalletRepository } from "./coins"