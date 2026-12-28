/**
 * Public member profile domain types.
 *
 * A PublicUserProfile is intentionally separate from User: it is the
 * privacy-first contract for what a member may choose to publish on /u/<profileName>.
 */

export type PublicProfileSocialLinkType =
  | "website"
  | "linkedin"
  | "instagram"
  | "youtube"
  | "github"
  | "x"
  | "other"

export type PublicProfileSocialLink = {
  type: PublicProfileSocialLinkType
  label: string
  url: string
}

export type PublicProfileVisibility = {
  showBadges: boolean
  showCommunitySince: boolean
  showPublicEvents: boolean
  showTestimonials: boolean
  showGamificationSummary: boolean
}

export type PublicProfileBadge = {
  id: string
  label: string
  description: string
  icon?: string
  assetKey?: string
  earnedAt?: Date
}

export type PublicProfileBadgeDto = Omit<PublicProfileBadge, "earnedAt"> & {
  earnedAt?: string
}

export type PublicUserProfile = {
  id: string
  userId: string
  profileName: string
  displayName: string
  avatarUrl?: string | null
  headline?: string | null
  bio?: string | null
  isPublic: boolean
  socialLinks: PublicProfileSocialLink[]
  visibility: PublicProfileVisibility
  createdAt: Date
  updatedAt: Date
}

export type PublicProfileEventDto = {
  slug: string
  title: string
  date?: string
  /** Début de l'atelier (ISO), quand il est connu. */
  startAt?: string
  format?: string
  location?: string
  topic?: string
  status: "upcoming" | "past"
  url: string
}

export type PublicUserProfileDto = {
  profileName: string
  displayName: string
  avatarUrl?: string | null
  headline?: string | null
  bio?: string | null
  socialLinks: PublicProfileSocialLink[]
  badges?: PublicProfileBadgeDto[]
  events?: PublicProfileEventDto[]
  communitySince?: string
}

export type CreatePublicUserProfileInput = {
  userId: string
  profileName: string
  displayName: string
  avatarUrl?: string | null
  headline?: string | null
  bio?: string | null
  isPublic?: boolean
  socialLinks?: PublicProfileSocialLink[]
  visibility?: Partial<PublicProfileVisibility>
}

export type UpdatePublicUserProfileInput = Partial<
  Omit<CreatePublicUserProfileInput, "userId">
>
