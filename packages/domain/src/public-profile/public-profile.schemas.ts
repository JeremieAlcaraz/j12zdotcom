import { z } from "zod"

import {
  PUBLIC_PROFILE_BADGE_IDS,
} from "./public-profile-badges"
import {
  DEFAULT_PUBLIC_PROFILE_VISIBILITY,
  PUBLIC_PROFILE_NAME_MAX_LENGTH,
  PUBLIC_PROFILE_NAME_MIN_LENGTH,
  PUBLIC_PROFILE_SOCIAL_LINKS_MAX,
  isReservedPublicProfileName,
  normalizePublicProfileName,
} from "./public-profile.rules"

const httpsUrlSchema = z.url().refine(
  value => value.startsWith("https://") || value.startsWith("http://"),
  "URL must start with http:// or https://"
)

const publicAvatarUrlSchema = z.string().refine(
  value => {
    if (value.startsWith("data:image/")) return /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/i.test(value)
    return httpsUrlSchema.safeParse(value).success
  },
  "Avatar must be an http(s) URL or a base64 data image"
)

export const PublicProfileNameSchema = z
  .string()
  .trim()
  .min(PUBLIC_PROFILE_NAME_MIN_LENGTH, "Profile name too short")
  .max(PUBLIC_PROFILE_NAME_MAX_LENGTH, "Profile name too long")
  .transform(normalizePublicProfileName)
  .pipe(
    z
      .string()
      .min(PUBLIC_PROFILE_NAME_MIN_LENGTH, "Profile name too short")
      .max(PUBLIC_PROFILE_NAME_MAX_LENGTH, "Profile name too long")
      .regex(
        /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])$/,
        "Profile name must contain only lowercase letters, numbers and hyphens"
      )
      .refine(value => !isReservedPublicProfileName(value), "Profile name is reserved")
  )

export const PublicProfileSocialLinkTypeSchema = z.enum([
  "website",
  "linkedin",
  "instagram",
  "youtube",
  "github",
  "x",
  "other",
])

export const PublicProfileSocialLinkSchema = z.object({
  type: PublicProfileSocialLinkTypeSchema,
  label: z.string().trim().min(1, "Label is required").max(60, "Label too long"),
  url: httpsUrlSchema,
})

const publicProfileVisibilityShape = {
  showBadges: z.boolean(),
  showCommunitySince: z.boolean(),
  showPublicEvents: z.boolean(),
  showTestimonials: z.boolean(),
  showGamificationSummary: z.boolean(),
}

export const PublicProfileVisibilitySchema = z.object({
  showBadges: publicProfileVisibilityShape.showBadges.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY.showBadges),
  showCommunitySince: publicProfileVisibilityShape.showCommunitySince.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY.showCommunitySince),
  showPublicEvents: publicProfileVisibilityShape.showPublicEvents.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY.showPublicEvents),
  showTestimonials: publicProfileVisibilityShape.showTestimonials.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY.showTestimonials),
  showGamificationSummary: publicProfileVisibilityShape.showGamificationSummary.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY.showGamificationSummary),
})

export const UpdatePublicProfileVisibilitySchema = z.object(publicProfileVisibilityShape).partial()

export const PublicProfileBadgeSchema = z.object({
  id: z.enum(PUBLIC_PROFILE_BADGE_IDS),
  label: z.string().min(1).max(80),
  description: z.string().min(1).max(240),
  icon: z.string().min(1).optional(),
  assetKey: z.string().min(1).optional(),
  earnedAt: z.date().optional(),
})

export const PublicProfileBadgeDtoSchema = PublicProfileBadgeSchema.omit({
  earnedAt: true,
}).extend({
  earnedAt: z.iso.datetime().optional(),
})

export const PublicProfileEventDtoSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  date: z.string().optional(),
  format: z.string().optional(),
  location: z.string().optional(),
  topic: z.string().optional(),
  status: z.enum(["upcoming", "past"]),
  url: z.string().min(1),
})

export const PublicUserProfileSchema = z.object({
  id: z.string().min(1),
  userId: z.string().min(1),
  profileName: PublicProfileNameSchema,
  displayName: z.string().trim().min(1, "Display name is required").max(100, "Display name too long"),
  avatarUrl: publicAvatarUrlSchema.nullable().optional(),
  headline: z.string().trim().max(120, "Headline too long").nullable().optional(),
  bio: z.string().trim().max(500, "Bio too long").nullable().optional(),
  isPublic: z.boolean().default(false),
  socialLinks: z.array(PublicProfileSocialLinkSchema).max(PUBLIC_PROFILE_SOCIAL_LINKS_MAX).default([]),
  visibility: PublicProfileVisibilitySchema.default(DEFAULT_PUBLIC_PROFILE_VISIBILITY),
  createdAt: z.date(),
  updatedAt: z.date(),
})

export const CreatePublicUserProfileSchema = PublicUserProfileSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  isPublic: z.boolean().default(false),
  socialLinks: z.array(PublicProfileSocialLinkSchema).max(PUBLIC_PROFILE_SOCIAL_LINKS_MAX).default([]),
  visibility: PublicProfileVisibilitySchema.partial().default(DEFAULT_PUBLIC_PROFILE_VISIBILITY),
})

export const UpdatePublicUserProfileSchema = z.object({
  profileName: PublicProfileNameSchema.optional(),
  displayName: z.string().trim().min(1, "Display name is required").max(100, "Display name too long").optional(),
  avatarUrl: publicAvatarUrlSchema.nullable().optional(),
  headline: z.string().trim().max(120, "Headline too long").nullable().optional(),
  bio: z.string().trim().max(500, "Bio too long").nullable().optional(),
  isPublic: z.boolean().optional(),
  socialLinks: z.array(PublicProfileSocialLinkSchema).max(PUBLIC_PROFILE_SOCIAL_LINKS_MAX).optional(),
  visibility: UpdatePublicProfileVisibilitySchema.optional(),
})
