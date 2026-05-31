import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  PublicProfileNameSchema,
  normalizePublicProfileName,
  type PublicProfileSocialLink,
  type PublicProfileSocialLinkType,
  type PublicUserProfileDto,
} from "@jeremie/domain"
import {
  getMyPublicProfile,
  publishMyPublicProfile,
  saveMyPublicProfile,
  unpublishMyPublicProfile,
  type EditablePublicProfile,
  type PublicProfileSettingsPatch,
} from "../api/publicProfileSettingsApi"
import { optimizeAvatarForUpload } from "../../auth/ui/avatar.utils"
import PublicProfileOptInToggle from "./PublicProfileOptInToggle"
import SoftPublicProfileView from "./SoftPublicProfileView"

type PublicProfileSettingsCardProps = {
  defaultDisplayName?: string
  defaultAvatarUrl?: string
}

type SocialLinkDraft = PublicProfileSocialLink & { localId: string }

type FormState = {
  profileName: string
  displayName: string
  avatarUrl: string
  headline: string
  bio: string
  showBadges: boolean
  showPublicEvents: boolean
  socialLinks: SocialLinkDraft[]
}

const SOCIAL_LINK_TYPES: Array<{ value: PublicProfileSocialLinkType; label: string }> = [
  { value: "website", label: "Site" },
  { value: "linkedin", label: "LinkedIn" },
  { value: "instagram", label: "Instagram" },
  { value: "youtube", label: "YouTube" },
  { value: "github", label: "GitHub" },
  { value: "x", label: "X" },
  { value: "other", label: "Autre" },
]

const emptyForm: FormState = {
  profileName: "",
  displayName: "",
  avatarUrl: "",
  headline: "",
  bio: "",
  showBadges: false,
  showPublicEvents: false,
  socialLinks: [],
}

function toDraftLinks(links: PublicProfileSocialLink[] = []): SocialLinkDraft[] {
  return links.map((link, index) => ({ ...link, localId: `${index}-${link.type}-${link.url}` }))
}

function isSupportedAvatarUrl(value: string | undefined): value is string {
  if (!value) return false
  if (/^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/i.test(value)) return true
  try {
    const url = new URL(value)
    return url.protocol === "https:" || url.protocol === "http:"
  } catch {
    return false
  }
}

function toFormState(profile: EditablePublicProfile | null, defaultDisplayName?: string, defaultAvatarUrl?: string): FormState {
  if (!profile) {
    const displayName = defaultDisplayName?.trim() || ""
    return {
      ...emptyForm,
      profileName: normalizePublicProfileName(displayName),
      displayName,
      avatarUrl: isSupportedAvatarUrl(defaultAvatarUrl) ? defaultAvatarUrl : "",
    }
  }

  return {
    profileName: profile.profileName,
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl ?? (isSupportedAvatarUrl(defaultAvatarUrl) ? defaultAvatarUrl : ""),
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    showBadges: profile.visibility.showBadges,
    showPublicEvents: profile.visibility.showPublicEvents,
    socialLinks: toDraftLinks(profile.socialLinks),
  }
}

function makePublicUrl(profileName: string): string {
  if (typeof window === "undefined") return `/u/${profileName}`
  return `${window.location.origin}/u/${profileName}`
}

function makeLocalId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function sanitizeSocialLinks(links: SocialLinkDraft[]): PublicProfileSocialLink[] {
  return links
    .map(link => ({
      type: link.type,
      label: link.label.trim(),
      url: link.url.trim(),
    }))
    .filter(link => link.label.length > 0 || link.url.length > 0)
}

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? "")
    .join("") || "?"
}

function validateSocialLinks(links: PublicProfileSocialLink[]): string | null {
  for (const link of links) {
    if (!link.label || !link.url) return "Chaque lien social doit avoir un label et une URL."
    try {
      const url = new URL(link.url)
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return "Les liens sociaux doivent commencer par http:// ou https://."
      }
    } catch {
      return "Une URL de lien social est invalide."
    }
  }

  return null
}

function serializeForm(form: FormState): string {
  return JSON.stringify({
    profileName: form.profileName,
    displayName: form.displayName,
    avatarUrl: form.avatarUrl,
    headline: form.headline,
    bio: form.bio,
    showBadges: form.showBadges,
    showPublicEvents: form.showPublicEvents,
    socialLinks: form.socialLinks.map(({ localId: _localId, ...link }) => link),
  })
}

function buildProfilePatch(form: FormState): { ok: true; patch: PublicProfileSettingsPatch } | { ok: false; error: string } {
  const parsedName = PublicProfileNameSchema.safeParse(form.profileName)
  if (!parsedName.success) return { ok: false, error: "Choisis une adresse publique valide avant d'enregistrer." }

  if (!form.displayName.trim()) return { ok: false, error: "Ajoute un nom public avant d'enregistrer." }

  const avatarUrl = form.avatarUrl.trim()
  if (avatarUrl && !isSupportedAvatarUrl(avatarUrl)) {
    return { ok: false, error: "L’avatar public doit être une URL http(s) ou une image de profil importée valide." }
  }

  const links = sanitizeSocialLinks(form.socialLinks)
  const linkError = validateSocialLinks(links)
  if (linkError) return { ok: false, error: linkError }

  return {
    ok: true,
    patch: {
      profileName: parsedName.data,
      displayName: form.displayName.trim(),
      headline: form.headline.trim() || null,
      avatarUrl: avatarUrl || null,
      bio: form.bio.trim() || null,
      socialLinks: links,
      visibility: { showBadges: form.showBadges, showPublicEvents: form.showPublicEvents },
    },
  }
}

export default function PublicProfileSettingsCard({ defaultDisplayName, defaultAvatarUrl }: PublicProfileSettingsCardProps) {
  const [profile, setProfile] = useState<EditablePublicProfile | null>(null)
  const [form, setForm] = useState<FormState>(() => toFormState(null, defaultDisplayName, defaultAvatarUrl))
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "publishing">("loading")
  const [autosaveStatus, setAutosaveStatus] = useState<"idle" | "dirty" | "saving" | "saved" | "error">("idle")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isEditingSlug, setIsEditingSlug] = useState(false)
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [hasCustomProfileName, setHasCustomProfileName] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  const lastSavedSignatureRef = useRef(serializeForm(toFormState(null, defaultDisplayName, defaultAvatarUrl)))
  const latestFormRef = useRef(form)

  useEffect(() => {
    latestFormRef.current = form
  }, [form])

  useEffect(() => {
    let mounted = true

    async function loadProfile() {
      setStatus("loading")
      setError(null)
      try {
        const loaded = await getMyPublicProfile()
        if (!mounted) return
        const loadedForm = toFormState(loaded, defaultDisplayName, defaultAvatarUrl)
        lastSavedSignatureRef.current = serializeForm(loadedForm)
        setProfile(loaded)
        setForm(loadedForm)
        setAutosaveStatus("saved")
        setHasCustomProfileName(Boolean(loaded?.profileName))
        setIsEditingSlug(false)
        setIsEditingAvatar(false)
      } catch (loadError) {
        if (!mounted) return
        setError(loadError instanceof Error ? loadError.message : "Impossible de charger le profil public.")
      } finally {
        if (mounted) setStatus("idle")
      }
    }

    void loadProfile()

    return () => {
      mounted = false
    }
  }, [defaultDisplayName, defaultAvatarUrl])

  useEffect(() => {
    if (status !== "idle") return

    const signature = serializeForm(form)
    if (signature === lastSavedSignatureRef.current) {
      setAutosaveStatus(current => current === "saving" ? current : "saved")
      return
    }

    const built = buildProfilePatch(form)
    if (!built.ok) {
      setAutosaveStatus("dirty")
      return
    }

    setAutosaveStatus("dirty")
    const timeout = window.setTimeout(() => {
      const signatureToSave = serializeForm(latestFormRef.current)
      const latestBuilt = buildProfilePatch(latestFormRef.current)
      if (!latestBuilt.ok) return

      setAutosaveStatus("saving")
      void saveMyPublicProfile(latestBuilt.patch)
        .then(saved => {
          const savedForm = toFormState(saved, defaultDisplayName, defaultAvatarUrl)
          lastSavedSignatureRef.current = signatureToSave
          setProfile(saved)
          if (serializeForm(latestFormRef.current) === signatureToSave) {
            lastSavedSignatureRef.current = serializeForm(savedForm)
            setForm(savedForm)
            setAutosaveStatus("saved")
          } else {
            setAutosaveStatus("dirty")
          }
        })
        .catch(saveError => {
          setAutosaveStatus("error")
          setError(saveError instanceof Error ? saveError.message : "Impossible d'enregistrer le profil public.")
        })
    }, 1000)

    return () => window.clearTimeout(timeout)
  }, [form, status, defaultDisplayName, defaultAvatarUrl])

  const normalizedProfileName = useMemo(() => normalizePublicProfileName(form.profileName), [form.profileName])
  const profileNameCheck = useMemo(() => PublicProfileNameSchema.safeParse(form.profileName), [form.profileName])
  const publicUrl = normalizedProfileName ? makePublicUrl(normalizedProfileName) : "/u/mon-profil"
  const isBusy = status === "loading" || status === "saving" || status === "publishing"
  const hasRequiredFields = profileNameCheck.success && form.displayName.trim().length > 0
  const canPublish = hasRequiredFields && !isBusy

  function updateForm(patch: Partial<FormState>) {
    setForm(current => ({ ...current, ...patch }))
    setMessage(null)
    setError(null)
  }

  function updateDisplayName(displayName: string) {
    setForm(current => ({
      ...current,
      displayName,
      profileName: hasCustomProfileName ? current.profileName : normalizePublicProfileName(displayName),
    }))
    setMessage(null)
    setError(null)
  }

  function updateProfileName(profileName: string) {
    setHasCustomProfileName(true)
    updateForm({ profileName })
  }

  function resetGeneratedProfileName() {
    setHasCustomProfileName(false)
    setIsEditingSlug(false)
    updateForm({ profileName: normalizePublicProfileName(form.displayName) })
  }

  async function importAvatar(file: File) {
    setError(null)
    setMessage(null)
    try {
      const avatarUrl = await optimizeAvatarForUpload(file)
      updateForm({ avatarUrl })
      setIsEditingAvatar(false)
    } catch (avatarError) {
      const reason = avatarError instanceof Error ? avatarError.message : "upload_failed"
      if (reason === "invalid_type") setError("Choisis une image pour ta photo publique.")
      else if (reason === "gif_too_large") setError("Ce GIF est un peu trop lourd. Essaie une image plus légère.")
      else if (reason === "too_large_hard") setError("Cette image est trop lourde. Essaie une image de moins de 10 Mo.")
      else setError("Impossible de préparer cette image. Essaie avec une autre photo.")
    }
  }

  async function saveProfile() {
    setStatus("saving")
    setError(null)
    setMessage(null)

    const built = buildProfilePatch(form)
    if (!built.ok) {
      setStatus("idle")
      setError(built.error)
      return null
    }

    try {
      const saved = await saveMyPublicProfile(built.patch)
      const savedForm = toFormState(saved, defaultDisplayName, defaultAvatarUrl)
      lastSavedSignatureRef.current = serializeForm(savedForm)
      setProfile(saved)
      setForm(savedForm)
      setAutosaveStatus("saved")
      setMessage("Profil public enregistré.")
      return saved
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Impossible d'enregistrer le profil public.")
      return null
    } finally {
      setStatus("idle")
    }
  }

  async function publishProfile() {
    const saved = await saveProfile()
    if (!saved) return

    setStatus("publishing")
    setError(null)
    setMessage(null)
    try {
      const published = await publishMyPublicProfile()
      const publishedForm = toFormState(published, defaultDisplayName, defaultAvatarUrl)
      lastSavedSignatureRef.current = serializeForm(publishedForm)
      setProfile(published)
      setForm(publishedForm)
      setAutosaveStatus("saved")
      setMessage(null)
      toast.success("Profil public publié ✨")
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Impossible d'activer le profil public.")
    } finally {
      setStatus("idle")
    }
  }

  async function unpublishProfile() {
    setStatus("publishing")
    setError(null)
    setMessage(null)
    try {
      const unpublished = await unpublishMyPublicProfile()
      const unpublishedForm = toFormState(unpublished, defaultDisplayName, defaultAvatarUrl)
      lastSavedSignatureRef.current = serializeForm(unpublishedForm)
      setProfile(unpublished)
      setForm(unpublishedForm)
      setAutosaveStatus("saved")
      setMessage(null)
      toast.error("Profil public désactivé")
    } catch (unpublishError) {
      setError(unpublishError instanceof Error ? unpublishError.message : "Impossible de désactiver le profil public.")
    } finally {
      setStatus("idle")
    }
  }

  function addSocialLink() {
    updateForm({
      socialLinks: [
        ...form.socialLinks,
        { localId: makeLocalId(), type: "website", label: "Site", url: "" },
      ],
    })
  }

  function updateSocialLink(localId: string, patch: Partial<SocialLinkDraft>) {
    updateForm({
      socialLinks: form.socialLinks.map(link => link.localId === localId ? { ...link, ...patch } : link),
    })
  }

  function removeSocialLink(localId: string) {
    updateForm({ socialLinks: form.socialLinks.filter(link => link.localId !== localId) })
  }

  const previewDisplayName = form.displayName.trim() || defaultDisplayName?.trim() || "Ton nom public"
  const previewHeadline = form.headline.trim() || "Designer d'expériences calmes pour mieux travailler sans s'épuiser."
  const previewBio = form.bio.trim() || "J'explore les rituels, outils et espaces numériques qui aident à avancer avec clarté, attention et douceur."
  const previewLinks = sanitizeSocialLinks(form.socialLinks).filter(link => link.label && link.url)
  const previewAvatarUrl = form.avatarUrl.trim()
  const canOpenPublicProfile = profileNameCheck.success && Boolean(normalizedProfileName)
  const autosaveLabel = autosaveStatus === "saving"
    ? "Sauvegarde automatique…"
    : autosaveStatus === "dirty"
      ? "Modifications en attente"
      : autosaveStatus === "error"
        ? "Sauvegarde à relancer"
        : "Modifications enregistrées"
  const previewProfile: PublicUserProfileDto = {
    profileName: normalizedProfileName || "mon-profil",
    displayName: previewDisplayName,
    avatarUrl: previewAvatarUrl || null,
    headline: previewHeadline,
    bio: previewBio,
    socialLinks: previewLinks,
  }

  return (
    <section aria-labelledby="public-profile-settings-title">
      <div className="overflow-hidden rounded-3xl border border-base-content/10 bg-base-100 shadow-sm shadow-base-content/5">
        <div className="public-profile-editor-layout grid gap-0 lg:items-stretch">
        <div className="min-w-0 p-4 sm:p-5 lg:pr-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-content/10 pb-4">
            <div>
              <h3 id="public-profile-settings-title" className="text-sm font-black uppercase tracking-wide text-base-content">
                Informations publiques
              </h3>
              <p className="mt-1 text-sm font-medium text-base-content/75">
                Ce que les visiteurs verront sur ta page.
              </p>
            </div>
            <span className={`rounded-full border px-3 py-1 text-xs font-black ${profile?.isPublic ? "border-success/35 bg-success/15 text-success" : "border-base-content/10 bg-base-200/80 text-base-content/80"}`}>
              {profile?.isPublic ? "Publié" : "Brouillon"}
            </span>
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Nom public
              <input value={form.displayName} onChange={event => updateDisplayName(event.target.value)} className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100" maxLength={100} disabled={isBusy} />
            </label>


            <div className="grid gap-3 rounded-2xl bg-base-200/55 p-3 text-sm text-base-content">
              <div className="flex items-center gap-3">
                {form.avatarUrl ? (
                  <img src={form.avatarUrl} alt="" className="h-14 w-14 rounded-2xl border border-primary/20 object-cover shadow-sm" />
                ) : (
                  <div className="grid h-14 w-14 place-items-center rounded-2xl border border-base-content/10 bg-base-100 text-sm font-black shadow-sm">
                    {getInitials(form.displayName || defaultDisplayName || "?")}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold">Photo publique</p>
                  <p className="mt-1 text-xs font-medium text-base-content/70">Utilisée sur ta page publique.</p>
                </div>
              </div>

              {isEditingAvatar && (
                <label className="grid gap-1 font-semibold">
                  Lien de l’image
                  <input value={form.avatarUrl} onChange={event => updateForm({ avatarUrl: event.target.value })} className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100" placeholder="https://..." type="url" disabled={isBusy} />
                  <span className="text-xs font-medium text-base-content/70">Colle l’adresse d’une image si tu veux remplacer la photo actuelle.</span>
                </label>
              )}

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={event => {
                  const file = event.target.files?.[0]
                  event.currentTarget.value = ""
                  if (file) void importAvatar(file)
                }}
              />

              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-xs rounded-xl border-base-content/15 bg-base-100 text-base-content" onClick={() => avatarInputRef.current?.click()} disabled={isBusy}>
                  Changer l’image
                </button>
                <button type="button" className="btn btn-xs rounded-xl border-base-content/15 bg-base-100 text-base-content/80" onClick={() => setIsEditingAvatar(current => !current)} disabled={isBusy}>
                  {isEditingAvatar ? "Masquer le lien" : "Coller un lien"}
                </button>
                {form.avatarUrl && (
                  <button type="button" className="btn btn-xs rounded-xl border-error/30 bg-error/10 text-error" onClick={() => updateForm({ avatarUrl: "" })} disabled={isBusy}>
                    Retirer
                  </button>
                )}
              </div>
            </div>

            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Headline
              <input value={form.headline} onChange={event => updateForm({ headline: event.target.value })} className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100" maxLength={120} placeholder="Ce que tu fais, en une phrase douce." disabled={isBusy} />
            </label>

            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Bio
              <textarea value={form.bio} onChange={event => updateForm({ bio: event.target.value })} className="textarea textarea-bordered min-h-28 rounded-xl border-base-300 bg-base-100" maxLength={500} placeholder="Quelques lignes pour te présenter." disabled={isBusy} />
              <span className="text-xs font-semibold text-base-content/70">{form.bio.length}/500</span>
            </label>

            <div className="grid gap-2">
              <PublicProfileOptInToggle
                checked={form.showBadges}
                disabled={isBusy}
                label="Afficher mes badges publics"
                description="Seulement les badges explicitement publics quand ils seront disponibles."
                onChange={checked => updateForm({ showBadges: checked })}
              />
              <PublicProfileOptInToggle
                checked={form.showPublicEvents}
                disabled={isBusy}
                label="Afficher mes événements publics"
                description="Montre les événements publics auxquels tu participes ou as participé."
                onChange={checked => updateForm({ showPublicEvents: checked })}
              />
            </div>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm font-bold text-base-content">Liens sociaux</h4>
              <button type="button" className="btn btn-sm rounded-xl border-base-content/15 bg-base-100 text-base-content disabled:border-base-content/10 disabled:bg-base-200/70 disabled:text-base-content/70" onClick={addSocialLink} disabled={isBusy || form.socialLinks.length >= 8}>Ajouter</button>
            </div>
            <div className="mt-3 grid gap-2">
              {form.socialLinks.length === 0 ? (
                <p className="rounded-xl border border-base-content/10 bg-base-200/70 p-3 text-xs font-medium text-base-content/75">Aucun lien pour le moment.</p>
              ) : form.socialLinks.map(link => (
                <div key={link.localId} className="grid gap-2 rounded-xl border border-base-content/10 bg-base-200/40 p-3">
                  <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
                    <select value={link.type} onChange={event => updateSocialLink(link.localId, { type: event.target.value as PublicProfileSocialLinkType })} className="select select-bordered h-10 min-h-10 rounded-xl border-base-300 bg-base-100" disabled={isBusy}>
                      {SOCIAL_LINK_TYPES.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
                    </select>
                    <input value={link.label} onChange={event => updateSocialLink(link.localId, { label: event.target.value })} className="input input-bordered h-10 rounded-xl border-base-300 bg-base-100" placeholder="Label" maxLength={60} disabled={isBusy} />
                  </div>
                  <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                    <input value={link.url} onChange={event => updateSocialLink(link.localId, { url: event.target.value })} className="input input-bordered h-10 rounded-xl border-base-300 bg-base-100" placeholder="https://..." type="url" disabled={isBusy} />
                    <button type="button" className="btn btn-sm rounded-xl border-error/30 bg-error/10 text-error" onClick={() => removeSocialLink(link.localId)} disabled={isBusy}>Retirer</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-base-200/55 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-base-content">Adresse publique</p>
                <a className="mt-1 block break-all text-sm font-black text-primary underline decoration-primary/40 underline-offset-2" href={normalizedProfileName ? `/u/${normalizedProfileName}` : "/u/mon-profil"}>
                  {publicUrl}
                </a>
              </div>
              <button type="button" className="btn btn-xs rounded-xl border-base-content/15 bg-base-100 text-base-content" onClick={() => setIsEditingSlug(current => !current)} disabled={isBusy}>
                {isEditingSlug ? "Masquer" : "Modifier"}
              </button>
            </div>

            {isEditingSlug && (
              <label className="mt-3 grid gap-1 text-sm font-semibold text-base-content">
                Slug personnalisé
                <input
                  value={form.profileName}
                  onChange={event => updateProfileName(event.target.value)}
                  className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100"
                  placeholder="mon-profil"
                  autoComplete="off"
                  disabled={isBusy}
                />
                <span className="text-xs font-medium text-base-content/70">
                  À modifier seulement si tu veux une adresse différente du nom public.
                </span>
                {profile?.isPublic && (
                  <span className="text-xs font-medium text-warning">Changer cette adresse peut casser les liens déjà partagés.</span>
                )}
                {form.profileName && !profileNameCheck.success && (
                  <span className="text-xs font-medium text-error">Adresse invalide ou réservée.</span>
                )}
                {hasCustomProfileName && (
                  <button type="button" className="justify-self-start text-xs font-bold text-primary underline decoration-primary/50 underline-offset-2" onClick={resetGeneratedProfileName} disabled={isBusy}>
                    Regénérer depuis le nom public
                  </button>
                )}
              </label>
            )}
          </div>

          {(error || message) && <p className={`mt-4 rounded-xl border p-3 text-sm font-medium ${error ? "border-error/30 bg-error/10 text-error" : "border-success/30 bg-success/10 text-success"}`}>{error ?? message}</p>}

          <div className="mt-5 border-t border-base-content/10 pt-4">
            <p className={`mb-3 text-xs font-bold ${autosaveStatus === "error" ? "text-warning" : "text-base-content/60"}`}>{autosaveLabel}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" className="btn rounded-xl border-0 bg-base-content text-base-100 hover:bg-base-content/85 disabled:bg-base-200/70 disabled:text-base-content/70" onClick={() => void saveProfile()} disabled={isBusy}>{status === "saving" ? "Enregistrement..." : "Enregistrer"}</button>
              {profile?.isPublic ? (
                <button type="button" className="btn rounded-xl border-error/30 bg-error/10 text-error hover:border-error/40 hover:bg-error/20 disabled:border-base-content/10 disabled:bg-base-200/70 disabled:text-base-content/70" onClick={() => void unpublishProfile()} disabled={isBusy}>Désactiver</button>
              ) : (
                <button type="button" className="btn rounded-xl border-0 bg-primary text-primary-content hover:bg-primary/90" onClick={() => void publishProfile()} disabled={!canPublish}>Publier</button>
              )}
            </div>
          </div>
        </div>

        <aside className="border-t border-base-content/10 p-4 sm:p-5 lg:border-l lg:border-t-0 lg:pl-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wide text-base-content">Preview publique réelle</p>
              <p className="mt-1 text-xs font-medium text-base-content/70">Rendu basé sur la page /u, avec tes modifications en direct.</p>
            </div>
            <span className={`rounded-full border px-2.5 py-1 text-[11px] font-black ${profile?.isPublic ? "border-success/35 bg-success/15 text-success" : "border-base-content/10 bg-base-100/80 text-base-content/75"}`}>{profile?.isPublic ? "Publié" : "Brouillon"}</span>
          </div>
          <div className="mt-4 grid gap-3">
            <div className="soft-profile-preview-frame overflow-hidden rounded-[2rem] border border-base-content/10 bg-[#faf9f6]">
              <div className="soft-profile-preview-scale">
                <SoftPublicProfileView profile={previewProfile} mode="preview" />
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
              <p className="truncate rounded-xl border border-base-content/10 bg-base-100 px-3 py-2 text-xs font-semibold text-base-content/75">{publicUrl}</p>
              <a className={`btn h-10 rounded-xl ${canOpenPublicProfile ? "border-0 bg-primary text-primary-content hover:bg-primary/90" : "pointer-events-none border-base-content/10 bg-base-200/70 text-base-content/60"}`} href={canOpenPublicProfile ? `/u/${normalizedProfileName}` : "/auth/profile"} aria-disabled={!canOpenPublicProfile}>Voir le profil public</a>
            </div>
            <p className="text-xs font-medium leading-relaxed text-base-content/70">Email, rôle, wallet et tickets restent privés.</p>
          </div>
        </aside>
        </div>
      </div>
    </section>
  )
}