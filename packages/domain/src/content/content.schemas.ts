import { z } from "zod"

const ContentKindSchema = z.enum(["article", "offer", "event"])
const EditorialStatusSchema = z.enum(["dev", "draft", "review", "published"])
const LifecycleStatusSchema = z.enum(["upcoming", "past", "archived", "active"])


const DateValueSchema = z.coerce.date()

const ContentBaseSchema = z.object({
  id: z.string().min(1, "id is required"),
  slug: z.string().min(1).optional(),
  kind: ContentKindSchema,
  title: z.string().min(1, "title is required"),
  excerpt: z.string().optional(),
  themes: z.array(z.string()).default([]),
  // Canonical split status model
  editorialStatus: EditorialStatusSchema,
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
  eventMeetingFallbackUntil: DateValueSchema.optional(),
  eventMeetingAccessType: z.enum(["open", "trusted", "restricted"]).optional(),
  eventMeetingAutoRecord: z.boolean().optional(),
  eventMeetingAssistantEnabled: z.boolean().optional(),
  eventMeetingAssistantProvider: z.string().min(1).optional(),

  // technical metadata
  createdAt: DateValueSchema.optional(),
  updatedAt: DateValueSchema.optional(),
  source: z.string().optional(),
  version: z.number().int().min(1).optional(),
  meta: z.record(z.string(), z.unknown()).optional(),
})

export const ArticleContentSchema = ContentBaseSchema.extend({
  kind: z.literal("article"),
})

export const OfferContentSchema = ContentBaseSchema.extend({
  kind: z.literal("offer"),
})

export const EventContentSchema = ContentBaseSchema.extend({
  kind: z.literal("event"),
  lifecycleStatus: z.enum(["upcoming", "past", "archived"]),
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
