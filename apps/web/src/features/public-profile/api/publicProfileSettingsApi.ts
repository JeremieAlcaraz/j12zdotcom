import type { PublicProfileSocialLink, PublicUserProfile, PublicUserProfileDto } from "@jeremie/domain"

export type EditablePublicProfile = Omit<PublicUserProfile, "createdAt" | "updatedAt"> & {
  createdAt: string
  updatedAt: string
}

export type PublicProfileSettingsPatch = {
  profileName?: string
  displayName?: string
  avatarUrl?: string | null
  headline?: string | null
  bio?: string | null
  socialLinks?: PublicProfileSocialLink[]
  visibility?: {
    showBadges?: boolean
    showPublicEvents?: boolean
  }
}

type ApiResult<T> = {
  success?: boolean
  data?: T
  error?: unknown
}

function apiErrorMessage(response: Response): string {
  if (response.status === 409) return "Cette adresse est déjà prise."
  return "Ta page ne s’enregistre pas pour le moment."
}

export async function getMyPublicProfile(): Promise<EditablePublicProfile | null> {
  const response = await fetch("/api/me/public-profile", {
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error("Ta page ne se charge pas pour le moment.")

  const payload = await response.json() as ApiResult<EditablePublicProfile | null>
  if (!payload.success) throw new Error("Ta page ne se charge pas pour le moment.")
  return payload.data ?? null
}

export async function saveMyPublicProfile(patch: PublicProfileSettingsPatch): Promise<EditablePublicProfile> {
  const response = await fetch("/api/me/public-profile", {
    method: "PUT",
    credentials: "include",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(patch),
  })

  if (!response.ok) throw new Error(apiErrorMessage(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Ta page ne s’enregistre pas pour le moment.")
  return payload.data
}

export async function publishMyPublicProfile(): Promise<EditablePublicProfile> {
  const response = await fetch("/api/me/public-profile/publish", {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error(apiErrorMessage(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Ta page ne se met pas en ligne pour le moment.")
  return payload.data
}

export async function unpublishMyPublicProfile(): Promise<EditablePublicProfile> {
  const response = await fetch("/api/me/public-profile/unpublish", {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error(apiErrorMessage(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Ta page ne se cache pas pour le moment.")
  return payload.data
}

/** Ce que les visiteurs voient vraiment, badges et ateliers compris. */
export async function getPublishedProfile(profileName: string): Promise<PublicUserProfileDto> {
  const response = await fetch(`/api/public-profiles/${encodeURIComponent(profileName)}`, { headers: { Accept: "application/json" } })
  const payload = await response.json() as ApiResult<PublicUserProfileDto>
  if (!response.ok || !payload.success || !payload.data) throw new Error("Published profile unavailable")
  return payload.data
}
