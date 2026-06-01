import { describe, expect, it } from "bun:test"

import {
  CreatePublicUserProfileSchema,
  PublicProfileNameSchema,
  PublicProfileVisibilitySchema,
  UpdatePublicUserProfileSchema,
  normalizePublicProfileName,
  toPublicUserProfileDto,
} from "./index"
import type { PublicUserProfile } from "./public-profile.types"

const baseProfile: PublicUserProfile = {
  id: "public_profile:abc",
  userId: "user:abc",
  profileName: "membre-doux",
  displayName: "Membre Doux",
  avatarUrl: "https://example.com/avatar.webp",
  headline: "J'organise mes idées avec douceur",
  bio: "Un petit profil public pour la communauté.",
  isPublic: true,
  socialLinks: [
    { type: "website", label: "Site", url: "https://example.com" },
  ],
  visibility: {
    showBadges: false,
    showCommunitySince: false,
    showPublicEvents: false,
    showTestimonials: false,
    showGamificationSummary: false,
  },
  createdAt: new Date("2026-05-27T10:00:00.000Z"),
  updatedAt: new Date("2026-05-27T10:00:00.000Z"),
}

describe("public profile name rules", () => {
  it("normalizes display-like input into a lowercase slug", () => {
    expect(normalizePublicProfileName(" Jérémie Àlcaraz 💜 ")).toBe("jeremie-alcaraz")
    expect(PublicProfileNameSchema.parse(" Laura Hoyez ")).toBe("laura-hoyez")
  })

  it("rejects reserved profile names", () => {
    expect(() => PublicProfileNameSchema.parse("admin")).toThrow("reserved")
    expect(() => PublicProfileNameSchema.parse("/API/")).toThrow("reserved")
  })

  it("rejects empty or too-short profile names after normalization", () => {
    expect(() => PublicProfileNameSchema.parse("💜💜💜")).toThrow()
    expect(() => PublicProfileNameSchema.parse("ab")).toThrow()
    expect(() => PublicProfileNameSchema.parse("ab!")).toThrow()
  })
})

describe("public profile privacy defaults", () => {
  it("keeps new profiles private by default", () => {
    const input = CreatePublicUserProfileSchema.parse({
      userId: "user:abc",
      profileName: "membre-doux",
      displayName: "Membre Doux",
    })

    expect(input.isPublic).toBe(false)
    expect(input.socialLinks).toEqual([])
  })

  it("keeps optional public sections hidden by default", () => {
    expect(PublicProfileVisibilitySchema.parse({})).toEqual({
      showBadges: false,
      showCommunitySince: false,
      showPublicEvents: false,
      showTestimonials: false,
      showGamificationSummary: false,
    })
  })
})

describe("public profile update schema", () => {
  it("does not apply creation defaults to empty patches", () => {
    expect(UpdatePublicUserProfileSchema.parse({})).toEqual({})
  })

  it("only returns the fields explicitly provided by the patch", () => {
    expect(UpdatePublicUserProfileSchema.parse({ bio: "Nouvelle bio" })).toEqual({
      bio: "Nouvelle bio",
    })
  })

  it("keeps nested visibility patches partial too", () => {
    expect(UpdatePublicUserProfileSchema.parse({ visibility: { showBadges: true } })).toEqual({
      visibility: { showBadges: true },
    })
  })

  it("accepts explicit data image avatars copied from account profile uploads", () => {
    const avatarUrl = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=="
    expect(UpdatePublicUserProfileSchema.parse({ avatarUrl })).toEqual({ avatarUrl })
  })
})

describe("public profile DTO", () => {
  it("returns null for private profiles", () => {
    expect(toPublicUserProfileDto({ profile: { ...baseProfile, isPublic: false } })).toBeNull()
  })

  it("returns an allowlisted public DTO without user internals", () => {
    const dto = toPublicUserProfileDto({
      profile: {
        ...baseProfile,
        visibility: { ...baseProfile.visibility, showBadges: true },
      },
      badges: [{
        id: "profile-completed",
        label: "Profil complété",
        description: "Bio et avatar ajoutés.",
        earnedAt: new Date("2026-05-27T12:00:00.000Z"),
      }],
    })

    expect(dto).toEqual({
      profileName: "membre-doux",
      displayName: "Membre Doux",
      avatarUrl: "https://example.com/avatar.webp",
      headline: "J'organise mes idées avec douceur",
      bio: "Un petit profil public pour la communauté.",
      socialLinks: [{ type: "website", label: "Site", url: "https://example.com" }],
      badges: [{
        id: "profile-completed",
        label: "Profil complété",
        description: "Bio et avatar ajoutés.",
        icon: undefined,
        earnedAt: "2026-05-27T12:00:00.000Z",
      }],
      events: undefined,
      communitySince: undefined,
    })
    expect("userId" in (dto ?? {})).toBe(false)
    expect("email" in (dto ?? {})).toBe(false)
    expect("role" in (dto ?? {})).toBe(false)
  })
})
