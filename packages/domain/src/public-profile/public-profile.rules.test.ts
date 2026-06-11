import { describe, expect, it } from "bun:test"

import {
  CreatePublicUserProfileSchema,
  PUBLIC_PROFILE_BADGE_CATALOG,
  PUBLIC_PROFILE_BADGE_IDS,
  PublicProfileBadgeSchema,
  PublicProfileNameSchema,
  PublicProfileVisibilitySchema,
  UpdatePublicUserProfileSchema,
  getPublicProfileBadgeDefinition,
  isPublicProfileBadgeId,
  listPublicProfileBadgeDefinitions,
  makePublicProfileBadgeFromDefinition,
  normalizePublicProfileName,
  toPublicUserProfileDto,
} from "./index"
import type { PublicProfileBadge, PublicUserProfile } from "./public-profile.types"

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

describe("public profile badge catalog", () => {
  it("contains the five MVP badge ids in stable display order", () => {
    expect(PUBLIC_PROFILE_BADGE_IDS).toEqual([
      "ticket-rose-x2",
      "profile-completed",
      "event-participant",
      "workshop-regular",
      "shared-testimonial",
    ])
    expect(PUBLIC_PROFILE_BADGE_CATALOG.map(badge => badge.id)).toEqual(PUBLIC_PROFILE_BADGE_IDS)
    expect(PUBLIC_PROFILE_BADGE_CATALOG.map(badge => badge.order)).toEqual([10, 20, 30, 40, 50])
  })

  it("keeps badge ids unique and labels public-safe", () => {
    const ids = PUBLIC_PROFILE_BADGE_CATALOG.map(badge => badge.id)
    expect(new Set(ids).size).toBe(ids.length)

    for (const badge of PUBLIC_PROFILE_BADGE_CATALOG) {
      expect(badge.label.trim().length).toBeGreaterThan(0)
      expect(badge.description.trim().length).toBeGreaterThan(0)
    }
  })

  it("defines ticket rose as the bonus pilot with the layered asset key", () => {
    expect(getPublicProfileBadgeDefinition("ticket-rose-x2")).toMatchObject({
      id: "ticket-rose-x2",
      kind: "bonus",
      assetKey: "badge-ticket-clean-layered",
      exposeEarnedAt: false,
    })
    expect(PublicProfileBadgeSchema.parse({
      id: "ticket-rose-x2",
      label: "Ticket rose x2",
      description: "Double doucement le quota mensuel de tickets roses.",
      assetKey: "badge-ticket-clean-layered",
    })).toMatchObject({ assetKey: "badge-ticket-clean-layered" })
  })

  it("does not include a founding member badge", () => {
    expect(isPublicProfileBadgeId("founding-member")).toBe(false)
    expect(getPublicProfileBadgeDefinition("founding-member")).toBeNull()
    expect(PUBLIC_PROFILE_BADGE_CATALOG.some(badge => badge.id === "founding-member")).toBe(false)
    expect(() => PublicProfileBadgeSchema.parse({
      id: "founding-member",
      label: "Membre fondateur",
      description: "Non retenu produit pour le MVP.",
    })).toThrow()
  })

  it("returns defensive copies of badge definitions", () => {
    const listed = listPublicProfileBadgeDefinitions()
    listed[0]!.label = "Mutated label"
    expect(getPublicProfileBadgeDefinition("ticket-rose-x2")?.label).toBe("Ticket rose x2")

    const single = getPublicProfileBadgeDefinition("ticket-rose-x2")
    expect(single).not.toBeNull()
    single!.label = "Another mutation"
    expect(getPublicProfileBadgeDefinition("ticket-rose-x2")?.label).toBe("Ticket rose x2")
  })

  it("builds public badge records from catalog definitions", () => {
    expect(makePublicProfileBadgeFromDefinition("ticket-rose-x2", { earnedAt: new Date("2026-06-10T10:00:00.000Z") })).toEqual({
      id: "ticket-rose-x2",
      label: "Ticket rose x2",
      description: "Double doucement le quota mensuel de tickets roses.",
      icon: undefined,
      assetKey: "badge-ticket-clean-layered",
    })

    expect(listPublicProfileBadgeDefinitions()).not.toBe(PUBLIC_PROFILE_BADGE_CATALOG)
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
        assetKey: undefined,
        earnedAt: "2026-05-27T12:00:00.000Z",
      }],
      events: undefined,
      communitySince: undefined,
    })
    expect("userId" in (dto ?? {})).toBe(false)
    expect("email" in (dto ?? {})).toBe(false)
    expect("role" in (dto ?? {})).toBe(false)
  })

  it("strips sensitive badge source fields from the public DTO", () => {
    const dto = toPublicUserProfileDto({
      profile: {
        ...baseProfile,
        visibility: { ...baseProfile.visibility, showBadges: true },
      },
      badges: [{
        id: "ticket-rose-x2",
        label: "Ticket rose x2",
        description: "Double doucement le quota mensuel de tickets roses.",
        assetKey: "badge-ticket-clean-layered",
        email: "you@example.com",
        role: "private_role_admin_secret",
        wallet: { freeBalance: 2 },
        ledger: [{ reason: "private_bonus" }],
        tickets: [{ id: "ticket:secret" }],
        testimonial: { id: "testimonial:secret", quote: "Merci", rating: 5 },
        event: { slug: "event-secret", title: "Private event" },
      } as unknown as PublicProfileBadge],
    })

    expect(dto?.badges).toEqual([{
      id: "ticket-rose-x2",
      label: "Ticket rose x2",
      description: "Double doucement le quota mensuel de tickets roses.",
      icon: undefined,
      assetKey: "badge-ticket-clean-layered",
      earnedAt: undefined,
    }])
    const publicBadge = dto!.badges![0]!
    expect("email" in publicBadge).toBe(false)
    expect("role" in publicBadge).toBe(false)
    expect("wallet" in publicBadge).toBe(false)
    expect("ledger" in publicBadge).toBe(false)
    expect("tickets" in publicBadge).toBe(false)
    expect("testimonial" in publicBadge).toBe(false)
    expect("event" in publicBadge).toBe(false)

    expect(JSON.stringify(dto)).not.toContain("you@example.com")
    expect(JSON.stringify(dto)).not.toContain("private_role_admin_secret")
    expect(JSON.stringify(dto)).not.toContain("wallet")
    expect(JSON.stringify(dto)).not.toContain("ledger")
    expect(JSON.stringify(dto)).not.toContain("ticket:secret")
    expect(JSON.stringify(dto)).not.toContain("testimonial:secret")
    expect(JSON.stringify(dto)).not.toContain("Private event")
  })
})
