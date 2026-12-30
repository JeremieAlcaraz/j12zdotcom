import {
  PublicProfileNameSchema,
  normalizePublicProfileName,
  type PublicProfileSocialLink,
  type PublicProfileSocialLinkType,
} from "@jeremie/domain"
import type { EditablePublicProfile, PublicProfileSettingsPatch } from "../api/publicProfileSettingsApi"

export type SocialLinkDraft = PublicProfileSocialLink & {
  localId: string
  /** Le nom se modifie à part : le champ ne disparaît pas quand le nom ressemble à celui du type. */
  hasOwnName: boolean
  /** La personne a quitté la ligne : on peut lui dire ce qui manque. */
  isLeft?: boolean
}

export type FormState = {
  profileName: string
  displayName: string
  avatarUrl: string
  headline: string
  bio: string
  showBadges: boolean
  showPublicEvents: boolean
  socialLinks: SocialLinkDraft[]
}

export const SOCIAL_LINK_TYPES: Array<{ value: PublicProfileSocialLinkType; label: string }> = [
  { value: "website", label: "Site" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
  { value: "x", label: "X" },
  { value: "other", label: "Autre" },
]

export function defaultLinkLabel(type: PublicProfileSocialLinkType): string {
  return SOCIAL_LINK_TYPES.find(option => option.value === type)?.label ?? "Lien"
}

function makeLocalId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function newLink(): SocialLinkDraft {
  return { localId: makeLocalId(), type: "website", label: defaultLinkLabel("website"), url: "", hasOwnName: false }
}

export function withLinkType(link: SocialLinkDraft, type: PublicProfileSocialLinkType): SocialLinkDraft {
  const hasDefaultLabel = link.label === defaultLinkLabel(link.type)
  return {
    ...link,
    type,
    label: hasDefaultLabel ? defaultLinkLabel(type) : link.label,
    hasOwnName: type === "other" || !hasDefaultLabel,
  }
}

export function isSupportedAvatarUrl(value: string | undefined): value is string {
  if (!value) return false
  if (/^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/i.test(value)) return true
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

/** Le brouillon de départ. Ensuite, seule la personne le modifie : une réponse du serveur n'y touche jamais. */
export function toFormState(profile: EditablePublicProfile | null, defaultDisplayName?: string, defaultAvatarUrl?: string): FormState {
  if (!profile) {
    const displayName = defaultDisplayName?.trim() || ""
    return {
      profileName: normalizePublicProfileName(displayName),
      displayName,
      avatarUrl: isSupportedAvatarUrl(defaultAvatarUrl) ? defaultAvatarUrl : "",
      headline: "",
      bio: "",
      showBadges: false,
      showPublicEvents: false,
      socialLinks: [],
    }
  }

  return {
    profileName: profile.profileName,
    displayName: profile.displayName,
    // Une photo retirée ne revient pas : la photo du compte n'est proposée qu'à la création.
    avatarUrl: profile.avatarUrl ?? "",
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    showBadges: profile.visibility.showBadges,
    showPublicEvents: profile.visibility.showPublicEvents,
    socialLinks: profile.socialLinks.map(link => ({
      ...link,
      localId: makeLocalId(),
      hasOwnName: link.type === "other" || link.label !== defaultLinkLabel(link.type),
    })),
  }
}

/** Ajoute https:// seulement devant un vrai nom de site, comme « exemple.fr/moi ». */
export function completeUrl(value: string): string {
  const url = value.trim()
  if (/^(?:[\p{L}\d-]+\.)+\p{L}{2,}(?:[/?#]\S*)?$/u.test(url)) return `https://${url}`
  return url.replace(/^https?:\/\//i, scheme => scheme.toLowerCase())
}

/** Ce qui empêche d'enregistrer cette ligne. Une adresse vide n'est pas une erreur : la ligne attend. */
export function linkProblem(link: Pick<SocialLinkDraft, "url" | "label">): { field: "url" | "label"; message: string } | null {
  const value = completeUrl(link.url)
  if (!value) return null
  if (!/^https?:\/\//.test(value)) {
    return { field: "url", message: /^[a-z][a-z\d+.-]*:/i.test(value) ? "L’adresse d’un lien commence par https://" : "Cette adresse est incomplète. Exemple : https://exemple.fr" }
  }
  try {
    const { hostname, username } = new URL(value)
    if (/\s/.test(value) || username || !/[^.]\.[^.]/.test(hostname)) throw new Error("incomplete")
  } catch {
    return { field: "url", message: "Cette adresse est incomplète. Exemple : https://exemple.fr" }
  }
  return link.label.trim() ? null : { field: "label", message: "Donne un nom à ce lien." }
}

/**
 * Ce qui part au serveur. Tant qu'une adresse est incomplète, les liens déjà enregistrés
 * restent comme ils sont et le reste de la page s'enregistre quand même.
 */
export function buildProfilePatch(form: FormState): { ok: true; patch: PublicProfileSettingsPatch } | { ok: false; error: string } {
  const parsedName = PublicProfileNameSchema.safeParse(form.profileName)
  if (!parsedName.success) return { ok: false, error: "Choisis une autre adresse pour ta page : celle-ci n’est pas possible." }

  if (!form.displayName.trim()) return { ok: false, error: "Ajoute ton nom pour enregistrer ta page." }

  const avatarUrl = form.avatarUrl.trim()
  if (avatarUrl && !isSupportedAvatarUrl(avatarUrl)) {
    return { ok: false, error: "Le lien de ta photo commence par https://" }
  }

  const socialLinks = form.socialLinks
    .map(({ type, label, url }) => ({ type, label: label.trim(), url: completeUrl(url) }))
    .filter(link => link.url)

  return {
    ok: true,
    patch: {
      profileName: parsedName.data,
      displayName: form.displayName.trim(),
      headline: form.headline.trim() || null,
      avatarUrl: avatarUrl || null,
      bio: form.bio.trim() || null,
      ...(form.socialLinks.some(linkProblem) ? {} : { socialLinks }),
      visibility: { showBadges: form.showBadges, showPublicEvents: form.showPublicEvents },
    },
  }
}

/** Sert à savoir si quelque chose reste à enregistrer. */
export function patchSignature(form: FormState): string | null {
  const built = buildProfilePatch(form)
  return built.ok ? JSON.stringify(built.patch) : null
}
