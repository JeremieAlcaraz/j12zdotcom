import type {
  PublicProfileBadge,
  PublicProfileBadgeDto,
  PublicProfileEventDto,
  PublicProfileVisibility,
  PublicUserProfile,
  PublicUserProfileDto,
} from "./public-profile.types"

export const PUBLIC_PROFILE_NAME_MIN_LENGTH = 3
export const PUBLIC_PROFILE_NAME_MAX_LENGTH = 40
export const PUBLIC_PROFILE_SOCIAL_LINKS_MAX = 8

export const PUBLIC_PROFILE_RESERVED_NAMES = [
  "admin",
  "api",
  "auth",
  "blog",
  "events",
  "help",
  "login",
  "logout",
  "me",
  "moderation",
  "settings",
  "shop",
  "signin",
  "signup",
  "support",
  "u",
  "user",
  "users",
] as const

export const DEFAULT_PUBLIC_PROFILE_VISIBILITY: PublicProfileVisibility = {
  showBadges: false,
  showCommunitySince: false,
  showPublicEvents: false,
  showTestimonials: false,
  showGamificationSummary: false,
}

export function normalizePublicProfileName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
}

export function isReservedPublicProfileName(profileName: string): boolean {
  return PUBLIC_PROFILE_RESERVED_NAMES.includes(
    normalizePublicProfileName(profileName) as (typeof PUBLIC_PROFILE_RESERVED_NAMES)[number]
  )
}

export function makeDefaultPublicProfileVisibility(
  patch: Partial<PublicProfileVisibility> = {}
): PublicProfileVisibility {
  return { ...DEFAULT_PUBLIC_PROFILE_VISIBILITY, ...patch }
}

export function toPublicProfileBadgeDto(badge: PublicProfileBadge): PublicProfileBadgeDto {
  return {
    id: badge.id,
    label: badge.label,
    description: badge.description,
    icon: badge.icon,
    assetKey: badge.assetKey,
    earnedAt: badge.earnedAt?.toISOString(),
  }
}

export function toPublicUserProfileDto(input: {
  profile: PublicUserProfile
  badges?: PublicProfileBadge[]
  events?: PublicProfileEventDto[]
}): PublicUserProfileDto | null {
  const { profile } = input

  if (!profile.isPublic) return null

  return {
    profileName: profile.profileName,
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    headline: profile.headline,
    bio: profile.bio,
    socialLinks: profile.socialLinks,
    badges: profile.visibility.showBadges ? (input.badges ?? []).map(toPublicProfileBadgeDto) : undefined,
    events: profile.visibility.showPublicEvents ? input.events : undefined,
    communitySince: profile.visibility.showCommunitySince
      ? profile.createdAt.toISOString()
      : undefined,
  }
}
