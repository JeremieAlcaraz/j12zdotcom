import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  PublicProfileNameSchema,
  normalizePublicProfileName,
  type PublicProfileSocialLink,
  type PublicProfileSocialLinkType,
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
import PublicProfilePreview from "./PublicProfilePreview"
import { getInitials } from "./publicProfileDisplay"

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

function defaultLinkLabel(type: PublicProfileSocialLinkType): string {
  return SOCIAL_LINK_TYPES.find(option => option.value === type)?.label ?? "Lien"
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
    .filter(link => link.url.length > 0)
}

function validateSocialLinks(links: PublicProfileSocialLink[]): string | null {
  for (const link of links) {
    if (!link.label || !link.url) return "Donne un nom à chacun de tes liens."
    try {
      const url = new URL(link.url)
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        return "L’adresse d’un lien commence par https://"
      }
    } catch {
      return "Vérifie l’adresse de tes liens : l’une d’elles est incomplète."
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
  if (!parsedName.success) return { ok: false, error: "Choisis une autre adresse pour ta page : celle-ci n’est pas possible." }

  if (!form.displayName.trim()) return { ok: false, error: "Ajoute ton nom pour enregistrer ta page." }

  const avatarUrl = form.avatarUrl.trim()
  if (avatarUrl && !isSupportedAvatarUrl(avatarUrl)) {
    return { ok: false, error: "Le lien de ta photo commence par https://" }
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
  const [error, setError] = useState<string | null>(null)
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [isPreviewShown, setIsPreviewShown] = useState(false)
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
        setIsEditingAvatar(false)
      } catch (loadError) {
        if (!mounted) return
        setError(loadError instanceof Error ? loadError.message : "Ta page ne se charge pas pour le moment.")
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
          setError(saveError instanceof Error ? saveError.message : "Ta page ne s’enregistre pas pour le moment.")
        })
    }, 1000)

    return () => window.clearTimeout(timeout)
  }, [form, status, defaultDisplayName, defaultAvatarUrl])

  const normalizedProfileName = useMemo(() => normalizePublicProfileName(form.profileName), [form.profileName])
  const profileNameCheck = useMemo(() => PublicProfileNameSchema.safeParse(form.profileName), [form.profileName])
  const isBusy = status === "loading" || status === "saving" || status === "publishing"
  const hasRequiredFields = profileNameCheck.success && form.displayName.trim().length > 0
  const canPublish = hasRequiredFields && !isBusy

  function updateForm(patch: Partial<FormState>) {
    setForm(current => ({ ...current, ...patch }))
    setError(null)
  }

  function updateDisplayName(displayName: string) {
    setForm(current => ({
      ...current,
      displayName,
      profileName: hasCustomProfileName ? current.profileName : normalizePublicProfileName(displayName),
    }))
    setError(null)
  }

  function updateProfileName(profileName: string) {
    setHasCustomProfileName(true)
    updateForm({ profileName })
  }

  function resetGeneratedProfileName() {
    setHasCustomProfileName(false)
    updateForm({ profileName: normalizePublicProfileName(form.displayName) })
  }

  async function importAvatar(file: File) {
    setError(null)
    try {
      const avatarUrl = await optimizeAvatarForUpload(file)
      updateForm({ avatarUrl })
      setIsEditingAvatar(false)
    } catch (avatarError) {
      const reason = avatarError instanceof Error ? avatarError.message : "upload_failed"
      if (reason === "invalid_type") setError("Choisis une image pour ta photo.")
      else if (reason === "gif_too_large") setError("Ce GIF est un peu trop lourd. Essaie une image plus légère.")
      else if (reason === "too_large_hard") setError("Cette image est trop lourde. Essaie une image de moins de 10 Mo.")
      else setError("Cette image ne s’ouvre pas. Essaie avec une autre.")
    }
  }

  async function saveProfile() {
    setStatus("saving")
    setError(null)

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
      return saved
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Ta page ne s’enregistre pas pour le moment.")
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
    try {
      const published = await publishMyPublicProfile()
      const publishedForm = toFormState(published, defaultDisplayName, defaultAvatarUrl)
      lastSavedSignatureRef.current = serializeForm(publishedForm)
      setProfile(published)
      setForm(publishedForm)
      setAutosaveStatus("saved")
      toast.success("Ta page est en ligne.")
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Ta page ne se met pas en ligne pour le moment.")
    } finally {
      setStatus("idle")
    }
  }

  async function unpublishProfile() {
    setStatus("publishing")
    setError(null)
    try {
      const unpublished = await unpublishMyPublicProfile()
      const unpublishedForm = toFormState(unpublished, defaultDisplayName, defaultAvatarUrl)
      lastSavedSignatureRef.current = serializeForm(unpublishedForm)
      setProfile(unpublished)
      setForm(unpublishedForm)
      setAutosaveStatus("saved")
      toast.success("Ta page est cachée.")
    } catch (unpublishError) {
      setError(unpublishError instanceof Error ? unpublishError.message : "Ta page ne se cache pas pour le moment.")
    } finally {
      setStatus("idle")
    }
  }

  function addSocialLink() {
    updateForm({
      socialLinks: [
        ...form.socialLinks,
        { localId: makeLocalId(), type: "website", label: defaultLinkLabel("website"), url: "" },
      ],
    })
  }

  function updateSocialLink(localId: string, patch: Partial<SocialLinkDraft>) {
    updateForm({
      socialLinks: form.socialLinks.map(link => link.localId === localId ? { ...link, ...patch } : link),
    })
  }

  function changeLinkType(link: SocialLinkDraft, type: PublicProfileSocialLinkType) {
    const hasDefaultLabel = link.label === defaultLinkLabel(link.type)
    updateSocialLink(link.localId, { type, label: hasDefaultLabel ? defaultLinkLabel(type) : link.label })
  }

  function completeLinkUrl({ localId, url }: SocialLinkDraft) {
    const trimmed = url.trim()
    if (/^[^\s/:]+\.[^\s:]+$/.test(trimmed)) updateSocialLink(localId, { url: `https://${trimmed}` })
  }

  function removeSocialLink(localId: string) {
    updateForm({ socialLinks: form.socialLinks.filter(link => link.localId !== localId) })
  }

  const built = buildProfilePatch(form)
  const problem = error ?? (autosaveStatus === "dirty" && !built.ok ? built.error : null)
  const siteAddress = `${window.location.host}/u/`

  return (
    <section className="soft-wrap" aria-label="Ma page publique">
      <div className="account-tabs profile-views" role="group" aria-label="Affichage">
        <button type="button" aria-pressed={!isPreviewShown} onClick={() => setIsPreviewShown(false)}>Modifier</button>
        <button type="button" aria-pressed={isPreviewShown} onClick={() => setIsPreviewShown(true)}>Aperçu</button>
      </div>

      <div className="profile-editor" data-view={isPreviewShown ? "preview" : "form"} aria-busy={status === "loading"}>
        <div className="profile-form">
          <div className="profile-group">
            <h2>Toi</h2>
            <div className="profile-photo">
              <div className="public-photo">
                {form.avatarUrl ? <img src={form.avatarUrl} alt="Ta photo" /> : <span aria-hidden="true">{getInitials(form.displayName)}</span>}
              </div>
              <div>
                <b>Ta photo</b>
                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={event => {
                    const file = event.target.files?.[0]
                    event.currentTarget.value = ""
                    if (file) void importAvatar(file)
                  }}
                />
                <div className="profile-photo__actions">
                  <button type="button" className="soft-button soft-button--outline soft-button--small" onClick={() => avatarInputRef.current?.click()} disabled={isBusy}>Changer</button>
                  <button type="button" className="soft-link" onClick={() => setIsEditingAvatar(current => !current)} disabled={isBusy} aria-expanded={isEditingAvatar}>Coller un lien</button>
                  {form.avatarUrl && <button type="button" className="soft-link" onClick={() => updateForm({ avatarUrl: "" })} disabled={isBusy}>Retirer</button>}
                </div>
              </div>
            </div>
            {isEditingAvatar && (
              <label>
                Lien de ta photo
                <input className="soft-field" type="url" value={form.avatarUrl.startsWith("data:") ? "" : form.avatarUrl} onChange={event => updateForm({ avatarUrl: event.target.value })} placeholder="https://…" disabled={isBusy} />
              </label>
            )}
            <label>
              Ton nom
              <input className="soft-field" value={form.displayName} onChange={event => updateDisplayName(event.target.value)} maxLength={100} autoComplete="name" disabled={isBusy} />
            </label>
            <label>
              Ce que tu fais, en une phrase
              <input className="soft-field" value={form.headline} onChange={event => updateForm({ headline: event.target.value })} maxLength={120} disabled={isBusy} />
            </label>
            <label>
              Quelques mots sur toi
              <textarea className="soft-field" value={form.bio} onChange={event => updateForm({ bio: event.target.value })} maxLength={500} disabled={isBusy} />
              <small>{form.bio.length} caractère{form.bio.length > 1 ? "s" : ""} sur 500</small>
            </label>
          </div>

          <div className="profile-group">
            <h2>Tes liens</h2>
            {form.socialLinks.map(link => (
              <div key={link.localId} className="profile-link">
                <label>
                  Où ?
                  <select className="soft-field" value={link.type} onChange={event => changeLinkType(link, event.target.value as PublicProfileSocialLinkType)} disabled={isBusy}>
                    {SOCIAL_LINK_TYPES.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
                  </select>
                </label>
                <label>
                  Adresse
                  <input className="soft-field" type="url" value={link.url} onChange={event => updateSocialLink(link.localId, { url: event.target.value })} onBlur={() => completeLinkUrl(link)} placeholder="https://…" disabled={isBusy} />
                </label>
                {(link.type === "other" || link.label !== defaultLinkLabel(link.type)) && (
                  <label className="profile-link__name">
                    Nom du lien
                    <input className="soft-field" value={link.label} onChange={event => updateSocialLink(link.localId, { label: event.target.value })} maxLength={60} disabled={isBusy} />
                  </label>
                )}
                <button type="button" className="soft-link" onClick={() => removeSocialLink(link.localId)} disabled={isBusy} aria-label={`Retirer le lien ${link.label}`}>Retirer</button>
              </div>
            ))}
            {form.socialLinks.length < 8 && (
              <button type="button" className="soft-button soft-button--outline soft-button--small" onClick={addSocialLink} disabled={isBusy}>Ajouter un lien</button>
            )}
          </div>

          <div className="profile-group">
            <h2>Ce que tu montres</h2>
            <PublicProfileOptInToggle checked={form.showBadges} disabled={isBusy} label="Mes badges" description="Gagnés en participant" onChange={checked => updateForm({ showBadges: checked })} />
            <PublicProfileOptInToggle checked={form.showPublicEvents} disabled={isBusy} label="Mes ateliers" description="Ceux à venir et ceux déjà suivis" onChange={checked => updateForm({ showPublicEvents: checked })} />
          </div>

          <div className="profile-group">
            <h2>L’adresse de ta page</h2>
            <label>
              {siteAddress}
              <input className="soft-field" value={form.profileName} onChange={event => updateProfileName(event.target.value)} autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={isBusy} />
              <small>Si tu la changes, pense à redonner le nouveau lien.</small>
            </label>
            {hasCustomProfileName && form.profileName !== normalizePublicProfileName(form.displayName) && (
              <button type="button" className="soft-link" onClick={resetGeneratedProfileName} disabled={isBusy}>Reprendre mon nom</button>
            )}
          </div>
        </div>

        <div className="profile-preview">
          <div className="profile-preview__head">
            <h2>Aperçu</h2>
            <span className="account-tag" data-ok={profile?.isPublic || undefined}>{profile?.isPublic ? "En ligne" : "Brouillon"}</span>
          </div>
          <PublicProfilePreview
            address={`${siteAddress}${normalizedProfileName}`}
            avatarUrl={form.avatarUrl.trim()}
            displayName={form.displayName.trim()}
            headline={form.headline.trim()}
            bio={form.bio.trim()}
            showBadges={form.showBadges}
            showPublicEvents={form.showPublicEvents}
            saved={profile}
          />
          <div className="soft-actions">
            {profile?.isPublic ? (
              <>
                <a className="soft-button" href={`/u/${profile.profileName}`}>Voir ma page</a>
                <button type="button" className="soft-link" onClick={() => void unpublishProfile()} disabled={isBusy}>La cacher</button>
              </>
            ) : (
              <button type="button" className="soft-button" onClick={() => void publishProfile()} disabled={!canPublish}>Mettre ma page en ligne</button>
            )}
            {!problem && <p className="profile-preview__note" role="status">{autosaveStatus === "saving" ? "J’enregistre…" : "Tout s’enregistre au fur et à mesure."}</p>}
          </div>
          {problem && (
            <p className="account-error" role="alert">
              {problem}{" "}
              {autosaveStatus === "error" && <button type="button" className="soft-link" onClick={() => void saveProfile()} disabled={isBusy}>Réessayer</button>}
            </p>
          )}
          <p className="profile-preview__note">Ton email, tes tickets et tes achats restent privés.</p>
        </div>
      </div>
    </section>
  )
}
