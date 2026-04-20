import { z } from "zod"

const ContentKindSchema = z.enum(["article", "offer", "event"])
const EditorialStatusSchema = z.enum(["dev", "draft", "review", "published"])
const LifecycleStatusSchema = z.enum(["upcoming", "past", "archived", "active"])

// Legacy status (compat) — will be phased out after editorial/lifecycle migration.
const ContentStatusSchema = z.enum(["draft", "published", "archived", "upcoming", "past"])
const ArticleOfferStatusSchema = z.enum(["draft", "published", "archived"])
const EventStatusSchema = z.enum(["draft", "upcoming", "past", "archived"])

const DateValueSchema = z.coerce.date()

const ContentBaseSchema = z.object({
  id: z.string().min(1, "id is required"),
  slug: z.string().min(1).optional(),
  kind: ContentKindSchema,
  title: z.string().min(1, "title is required"),
  excerpt: z.string().optional(),
  themes: z.array(z.string()).default([]),
  // Legacy combined status (compat)
  status: ContentStatusSchema.default("draft"),

  // Canonical split status model
  editorialStatus: EditorialStatusSchema.optional(),
  lifecycleStatus: LifecycleStatusSchema.optional(),
  format: z.string().optional(),
  level: z.string().optional(),
  mode: z.string().optional(),
  url: z.string().min(1, "url is required"),
  image: z.string().optional(),
  publishedAt: DateValueSchema.optional(),

  // v2 - typed kind-specific fields
  articleLevel: z.string().optional(),
  articleReadingTimeMin: z.number().int().min(0).optional(),
  offerPriceCents: z.number().int().min(0).optional(),
  offerCurrency: z.string().optional(),
  offerCtaUrl: z.string().optional(),
  offerCtaLabel: z.string().optional(),
  eventStartAt: DateValueSchema.optional(),
  eventEndAt: DateValueSchema.optional(),
  eventLocation: z.string().optional(),
  eventCapacity: z.number().int().min(0).optional(),
  eventMeetingProvider: z.string().optional(),
  eventMeetingUrl: z.string().optional(),
  eventCalendarEventId: z.string().optional(),

  // technical metadata
  createdAt: DateValueSchema.optional(),
  updatedAt: DateValueSchema.optional(),
  source: z.string().optional(),
  version: z.number().int().min(1).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
})

export const ArticleContentSchema = ContentBaseSchema.extend({
  kind: z.literal("article"),
  status: ArticleOfferStatusSchema.default("draft"),
})

export const OfferContentSchema = ContentBaseSchema.extend({
  kind: z.literal("offer"),
  status: ArticleOfferStatusSchema.default("draft"),
})

export const EventContentSchema = ContentBaseSchema.extend({
  kind: z.literal("event"),
  status: EventStatusSchema.default("upcoming"),
}).superRefine((value, ctx) => {
  if (value.eventEndAt && !value.eventStartAt) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "eventEndAt requires eventStartAt",
      path: ["eventEndAt"],
    })
  }
})

export const ContentUpsertSchema = z.discriminatedUnion("kind", [
  ArticleContentSchema,
  OfferContentSchema,
  EventContentSchema,
])

export type ContentUpsertSchemaType = z.infer<typeof ContentUpsertSchema>

export { EditorialStatusSchema, LifecycleStatusSchema }
