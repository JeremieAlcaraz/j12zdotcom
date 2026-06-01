import type { PublicProfileSocialLink, PublicUserProfile } from "@jeremie/domain"

export type EditablePublicProfile = Omit<PublicUserProfile, "createdAt" | "updatedAt"> & {
  createdAt: string
  updatedAt: string
}

export type PublicProfileMenuTarget = {
  label: "Mon profil" | "Créer mon profil public"
  href: string
  isPublic: boolean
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

async function parseApiError(response: Response): Promise<string> {
  const payload = await response.json().catch(() => null) as { error?: unknown } | null
  if (response.status === 409) return "Cette adresse publique est déjà prise."
  if (payload?.error && typeof payload.error === "string") return payload.error
  return "Impossible d'enregistrer le profil public pour le moment."
}

export async function getMyPublicProfile(): Promise<EditablePublicProfile | null> {
  const response = await fetch("/api/me/public-profile", {
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error("Impossible de charger le profil public.")

  const payload = await response.json() as ApiResult<EditablePublicProfile | null>
  if (!payload.success) throw new Error("Impossible de charger le profil public.")
  return payload.data ?? null
}

export function publicProfileToMenuTarget(profile: EditablePublicProfile | null): PublicProfileMenuTarget {
  if (profile?.isPublic && profile.profileName) {
    return {
      label: "Mon profil",
      href: `/u/${profile.profileName}`,
      isPublic: true,
    }
  }

  return {
    label: "Créer mon profil public",
    href: "/auth/profile",
    isPublic: false,
  }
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

  if (!response.ok) throw new Error(await parseApiError(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Impossible d'enregistrer le profil public.")
  return payload.data
}

export async function publishMyPublicProfile(): Promise<EditablePublicProfile> {
  const response = await fetch("/api/me/public-profile/publish", {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error(await parseApiError(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Impossible de publier le profil public.")
  return payload.data
}

export async function unpublishMyPublicProfile(): Promise<EditablePublicProfile> {
  const response = await fetch("/api/me/public-profile/unpublish", {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
  })

  if (!response.ok) throw new Error(await parseApiError(response))

  const payload = await response.json() as ApiResult<EditablePublicProfile>
  if (!payload.success || !payload.data) throw new Error("Impossible de désactiver le profil public.")
  return payload.data
}
