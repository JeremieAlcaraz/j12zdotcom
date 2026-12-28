/**
 * @jeremie/domain - Business logic layer (DB-agnostic)
 *
 * Ce package contient:
 * - Types du domaine (User, Offer, Article, etc.)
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

// Durable bulk-email campaign audit domain
export type {
  CreateEmailCampaignInput,
  CreateEmailDeliveryInput,
  EmailCampaign,
  EmailCampaignAudit,
  EmailCampaignEnvironment,
  EmailCampaignRepository,
  EmailCampaignStatus,
  EmailCampaignTargetKind,
  HistoricalEmailDeliveryInput,
  ImportHistoricalEmailCampaignInput,
  ImportHistoricalEmailCampaignResult,
  EmailDelivery,
  EmailDeliveryPhase,
  EmailDeliveryReconciliationAction,
  EmailDeliveryStatus,
} from "./email-campaign"

// Meeting intelligence domain
export type {
  MeetingIntelligenceProviderName,
  MeetingReportRecord,
  MeetingReportRepository,
  MeetingReportStatus,
  MeetingWebhookDeliveryInput,
  MeetingWebhookIngestResult,
} from "./meeting-intelligence"

// User domain
export type { User, CreateUserInput, UpdateUserInput, UserRepository } from "./user"
export { makeUserService, type UserService, type UserServiceDeps, UserCreateSchema, UserUpdateSchema } from "./user"

// Public profile domain
export type {
  CreatePublicUserProfileInput,
  PublicProfileBadge,
  PublicProfileBadgeAssignment,
  PublicProfileBadgeAssignmentRepository,
  PublicProfileBadgeDefinition,
  PublicProfileBadgeDto,
  PublicProfileBadgeId,
  PublicProfileBadgeKind,
  PublicProfileEventDto,
  PublicProfileSocialLink,
  PublicProfileSocialLinkType,
  PublicProfileVisibility,
  PublicUserProfile,
  PublicUserProfileDto,
  PublicUserProfileRepository,
  RevokePublicProfileBadgeAssignmentInput,
  UpdatePublicUserProfileInput,
  UpsertPublicProfileBadgeAssignmentInput,
} from "./public-profile"
export {
  CreatePublicUserProfileSchema,
  DEFAULT_PUBLIC_PROFILE_VISIBILITY,
  PUBLIC_PROFILE_BADGE_CATALOG,
  PUBLIC_PROFILE_BADGE_IDS,
  PUBLIC_PROFILE_NAME_MAX_LENGTH,
  PUBLIC_PROFILE_NAME_MIN_LENGTH,
  PUBLIC_PROFILE_RESERVED_NAMES,
  PUBLIC_PROFILE_SOCIAL_LINKS_MAX,
  PublicProfileBadgeDtoSchema,
  PublicProfileBadgeSchema,
  PublicProfileEventDtoSchema,
  PublicProfileNameSchema,
  PublicProfileSocialLinkSchema,
  PublicProfileSocialLinkTypeSchema,
  PublicProfileVisibilitySchema,
  PublicUserProfileSchema,
  UpdatePublicProfileVisibilitySchema,
  UpdatePublicUserProfileSchema,
  getPublicProfileBadgeDefinition,
  isPublicProfileBadgeId,
  isReservedPublicProfileName,
  listPublicProfileBadgeDefinitions,
  makeDefaultPublicProfileVisibility,
  makePublicProfileBadgeFromDefinition,
  normalizePublicProfileName,
  toPublicProfileBadgeDto,
  toPublicUserProfileDto,
} from "./public-profile"

// Offer domain (canonical commerce naming)
export type { Offer, OfferKind, UpsertOfferInput, CreateOfferInput, UpdateOfferInput, OfferRepository } from "./offer"
export {
  makeOfferService,
  type OfferService,
  type OfferServiceDeps,
  OfferCreateSchema,
  OfferUpdateSchema,
} from "./offer"

// Article domain
export type { Article, CreateArticleInput, UpdateArticleInput, ArticleRepository } from "./article"
export { makeArticleService, type ArticleService, type ArticleServiceDeps, ArticleCreateSchema, ArticleUpdateSchema } from "./article"

// Order domain
export type { Order, CreateOrderInput, OrderPaymentStatus, OrderRepository, PaidTicketOrderResult } from "./order"
export { makeOrderService, type OrderService, type OrderServiceDeps } from "./order"

// Event domain
export type { EventRegistration, CreateEventRegistrationInput, EventRegistrationStatus, ScheduledReminder, ScheduledReminderKind, ScheduledReminderStatus, EventRegistrationRepository, UserEventLog, UserEventAction, AppendUserEventLogInput, UserEventLogRepository } from "./event"

// Comment domain
export type {
  CommentReactionEmoji,
  CommentReactionRecord,
  CommentReactionSummary,
  CommentRecord,
  CommentReplyRecord,
  CommentStatus,
  CommentTargetType,
  CreateCommentInput,
  ModerateCommentInput,
  ToggleCommentReactionInput,
  ToggleCommentReactionResult,
  CommentRepository,
} from "./comment"
export { COMMENT_REACTION_EMOJIS, COMMENT_REACTION_IDS } from "./comment"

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
export type { CoinWallet, LoveCoinLedgerEntry, CoinTransactionType, CoinTransactionReason, CoinTransactionMetadata, CreditCoinsInput, DebitCoinsInput, RedeemCoinsForPaidTicketInput, RedeemCoinsForPaidTicketResult, CoinWalletRepository } from "./coins"

// Gamification domain (Love Coins rules + ticket policies)
export {
  GAMIFICATION_MONTHLY_FREE_TICKET_RULE,
  GAMIFICATION_REWARD_RULES,
  GAMIFICATION_RULES,
  GAMIFICATION_TICKET_REDEMPTION_RULE,
  type GamificationReason,
  type GamificationRedemptionReason,
  type GamificationRewardKey,
  type GamificationRewardReason,
} from "./gamification"
export type {
  GamificationIdempotencyStrategy,
  GamificationMonthlyFreeTicketRule,
  GamificationRewardCategory,
  GamificationRewardRule,
  GamificationTicketRedemptionRule,
  GamificationWalletDto,
} from "./gamification"

// Invoice domain (facture d'une commande, sans son dessin)
export * from "./invoice"

// Billing domain (adresse de facturation et client Stripe d'un compte)
export * from "./billing"
