import { useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"
import {
  PublicProfileNameSchema,
  normalizePublicProfileName,
  type PublicProfileSocialLinkType,
} from "@jeremie/domain"
import {
  getMyPublicProfile,
  publishMyPublicProfile,
  saveMyPublicProfile,
  unpublishMyPublicProfile,
  type EditablePublicProfile,
} from "../api/publicProfileSettingsApi"
import { optimizeAvatarForUpload } from "../../auth/ui/avatar.utils"
import PublicProfileOptInToggle from "./PublicProfileOptInToggle"
import PublicProfilePreview from "./PublicProfilePreview"
import { getInitials } from "./publicProfileDisplay"
import {
  SOCIAL_LINK_TYPES,
  buildProfilePatch,
  completeUrl,
  linkProblem,
  newLink,
  patchSignature,
  toFormState,
  withLinkType,
  type FormState,
  type SocialLinkDraft,
} from "./publicProfileForm"

type PublicProfileSettingsCardProps = {
  defaultDisplayName?: string
  defaultAvatarUrl?: string
}

const AUTOSAVE_DELAY_MS = 1000
/** Un message affiché dès la sortie du champ décalerait le bouton que la personne est en train de cliquer. */
const LINK_MESSAGE_DELAY_MS = 250

const messageOf = (error: unknown, fallback: string) => error instanceof Error ? error.message : fallback

export default function PublicProfileSettingsCard({ defaultDisplayName, defaultAvatarUrl }: PublicProfileSettingsCardProps) {
  const [profile, setProfile] = useState<EditablePublicProfile | null>(null)
  const [form, setForm] = useState<FormState>(() => toFormState(null, defaultDisplayName, defaultAvatarUrl))
  const [status, setStatus] = useState<"idle" | "loading" | "unavailable" | "publishing">("loading")
  const [isSaving, setIsSaving] = useState(false)
  const [hasSaveFailed, setHasSaveFailed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isEditingAvatar, setIsEditingAvatar] = useState(false)
  const [isPreviewShown, setIsPreviewShown] = useState(false)
  const [hasCustomProfileName, setHasCustomProfileName] = useState(false)
  const avatarInputRef = useRef<HTMLInputElement>(null)
  // Lu par les enregistrements en attente : toujours la dernière frappe.
  const formRef = useRef(form)
  const savedSignatureRef = useRef<string | null>(null)
  const saveQueueRef = useRef<Promise<unknown>>(Promise.resolve())

  function changeForm(change: (current: FormState) => FormState) {
    formRef.current = change(formRef.current)
    setForm(formRef.current)
  }

  async function loadProfile(isCurrent: () => boolean = () => true) {
    setStatus("loading")
    setError(null)
    try {
      const loaded = await getMyPublicProfile()
      if (!isCurrent()) return
      if (loaded) changeForm(() => toFormState(loaded))
      savedSignatureRef.current = patchSignature(formRef.current)
      setProfile(loaded)
      setHasCustomProfileName(Boolean(loaded))
      setStatus("idle")
    } catch (loadError) {
      if (!isCurrent()) return
      // Sans la page enregistrée, écrire ici remplacerait tout par des champs vides.
      setStatus("unavailable")
      setError(messageOf(loadError, "Ta page ne se charge pas pour le moment."))
    }
  }

  useEffect(() => {
    let mounted = true
    void loadProfile(() => mounted)
    return () => {
      mounted = false
    }
  }, [])

  /** Un seul enregistrement à la fois, dans l'ordre. La réponse ne modifie jamais ce qui est à l'écran. */
  function saveProfile(): Promise<boolean> {
    const save = saveQueueRef.current.then(async () => {
      const built = buildProfilePatch(formRef.current)
      if (!built.ok) return false
      const signature = JSON.stringify(built.patch)
      if (signature === savedSignatureRef.current) return true

      setIsSaving(true)
      try {
        const saved = await saveMyPublicProfile(built.patch)
        savedSignatureRef.current = signature
        setProfile(saved)
        setHasSaveFailed(false)
        setError(null)
        return true
      } catch (saveError) {
        setHasSaveFailed(true)
        setError(messageOf(saveError, "Ta page ne s’enregistre pas pour le moment."))
        return false
      } finally {
        setIsSaving(false)
      }
    })
    saveQueueRef.current = save
    return save
  }

  useEffect(() => {
    if (status !== "idle") return
    const signature = patchSignature(form)
    if (!signature || signature === savedSignatureRef.current) return

    const timeout = window.setTimeout(() => void saveProfile(), AUTOSAVE_DELAY_MS)
    return () => window.clearTimeout(timeout)
  }, [form, status])

  const normalizedProfileName = useMemo(() => normalizePublicProfileName(form.profileName), [form.profileName])
  const profileNameCheck = useMemo(() => PublicProfileNameSchema.safeParse(form.profileName), [form.profileName])
  const isBusy = status !== "idle"
  // Pendant une mise en ligne, on peut continuer à écrire.
  const isLocked = status === "loading" || status === "unavailable"
  const hasRequiredFields = profileNameCheck.success && form.displayName.trim().length > 0
  const canPublish = hasRequiredFields && !isBusy

  function updateForm(patch: Partial<FormState>) {
    changeForm(current => ({ ...current, ...patch }))
    setError(null)
  }

  function updateDisplayName(displayName: string) {
    updateForm({ displayName, ...(hasCustomProfileName ? {} : { profileName: normalizePublicProfileName(displayName) }) })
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

  async function publishProfile() {
    if (form.socialLinks.some(linkProblem)) {
      changeForm(current => ({ ...current, socialLinks: current.socialLinks.map(link => ({ ...link, isLeft: true })) }))
      setError("Termine d’abord tes liens, ou retire celui qui bloque.")
      return
    }

    setStatus("publishing")
    setError(null)
    if (await saveProfile()) {
      try {
        setProfile(await publishMyPublicProfile())
        toast.success("Ta page est en ligne.")
      } catch (publishError) {
        setError(messageOf(publishError, "Ta page ne se met pas en ligne pour le moment."))
      }
    }
    setStatus("idle")
  }

  async function unpublishProfile() {
    setStatus("publishing")
    setError(null)
    // L'enregistrement en cours finit d'abord : sa réponse dirait encore « En ligne ».
    await saveQueueRef.current
    try {
      setProfile(await unpublishMyPublicProfile())
      toast.success("Ta page est cachée.")
    } catch (unpublishError) {
      setError(messageOf(unpublishError, "Ta page ne se cache pas pour le moment."))
    }
    setStatus("idle")
  }

  function updateSocialLink(localId: string, change: (link: SocialLinkDraft) => SocialLinkDraft) {
    changeForm(current => ({ ...current, socialLinks: current.socialLinks.map(link => link.localId === localId ? change(link) : link) }))
    setError(null)
  }

  function addSocialLink() {
    updateForm({ socialLinks: [...formRef.current.socialLinks, newLink()] })
  }

  function removeSocialLink(localId: string) {
    updateForm({ socialLinks: formRef.current.socialLinks.filter(link => link.localId !== localId) })
  }

  /** Une fois le champ quitté, l'adresse prend sa forme complète, puis on dit ce qui manque. */
  function leaveSocialLink(localId: string) {
    const change = (patch: Partial<SocialLinkDraft>) => changeForm(current => ({
      ...current,
      socialLinks: current.socialLinks.map(link => link.localId === localId ? { ...link, ...patch } : link),
    }))
    const url = formRef.current.socialLinks.find(link => link.localId === localId)?.url
    if (url) change({ url: completeUrl(url) })
    window.setTimeout(() => change({ isLeft: true }), LINK_MESSAGE_DELAY_MS)
  }

  const built = buildProfilePatch(form)
  const problem = error ?? (!isBusy && !built.ok ? built.error : null)
  const siteAddress = `${window.location.host}/u/`

  return (
    <section className="soft-wrap" aria-label="Ma page publique">
      <div className="account-tabs profile-views" role="group" aria-label="Affichage">
        <button type="button" aria-pressed={!isPreviewShown} onClick={() => setIsPreviewShown(false)}>Modifier</button>
        <button type="button" aria-pressed={isPreviewShown} onClick={() => setIsPreviewShown(true)}>Aperçu</button>
      </div>

      <div className="profile-editor" data-view={isPreviewShown ? "preview" : "form"} aria-busy={status === "loading"}>
        <div className="profile-form" onBlur={() => { if (status === "idle") void saveProfile() }}>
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
                  <button type="button" className="soft-button soft-button--outline soft-button--small" onClick={() => avatarInputRef.current?.click()} disabled={isLocked}>Changer</button>
                  <button type="button" className="soft-link" onClick={() => setIsEditingAvatar(current => !current)} disabled={isLocked} aria-expanded={isEditingAvatar}>Coller un lien</button>
                  {form.avatarUrl && <button type="button" className="soft-link" onClick={() => updateForm({ avatarUrl: "" })} disabled={isLocked}>Retirer</button>}
                </div>
              </div>
            </div>
            {isEditingAvatar && (
              <label>
                Lien de ta photo
                <input className="soft-field" type="url" value={form.avatarUrl.startsWith("data:") ? "" : form.avatarUrl} onChange={event => updateForm({ avatarUrl: event.target.value })} placeholder="https://…" disabled={isLocked} />
              </label>
            )}
            <label>
              Ton nom
              <input className="soft-field" value={form.displayName} onChange={event => updateDisplayName(event.target.value)} maxLength={100} autoComplete="name" disabled={isLocked} />
            </label>
            <label>
              Ce que tu fais, en une phrase
              <input className="soft-field" value={form.headline} onChange={event => updateForm({ headline: event.target.value })} maxLength={120} disabled={isLocked} />
            </label>
            <label>
              Quelques mots sur toi
              <textarea className="soft-field" value={form.bio} onChange={event => updateForm({ bio: event.target.value })} maxLength={500} disabled={isLocked} />
              <small>{form.bio.length} caractère{form.bio.length > 1 ? "s" : ""} sur 500</small>
            </label>
          </div>

          <div className="profile-group">
            <h2>Tes liens</h2>
            {form.socialLinks.map(link => {
              const missing = link.isLeft ? linkProblem(link) : null
              const errorId = `lien-${link.localId}`
              return (
                <div key={link.localId} className="profile-link">
                  <label>
                    Où ?
                    <select className="soft-field" value={link.type} onChange={event => updateSocialLink(link.localId, current => withLinkType(current, event.target.value as PublicProfileSocialLinkType))} disabled={isLocked}>
                      {SOCIAL_LINK_TYPES.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
                    </select>
                  </label>
                  <label>
                    Adresse
                    <input className="soft-field" type="url" value={link.url} onChange={event => updateSocialLink(link.localId, current => ({ ...current, url: event.target.value, isLeft: false }))} onBlur={() => leaveSocialLink(link.localId)} placeholder="https://…" aria-invalid={missing?.field === "url" || undefined} aria-describedby={missing?.field === "url" ? errorId : undefined} disabled={isLocked} />
                  </label>
                  {link.hasOwnName && (
                    <label className="profile-link__name">
                      Nom du lien
                      <input className="soft-field" value={link.label} onChange={event => updateSocialLink(link.localId, current => ({ ...current, label: event.target.value, isLeft: false }))} onBlur={() => leaveSocialLink(link.localId)} maxLength={60} aria-invalid={missing?.field === "label" || undefined} aria-describedby={missing?.field === "label" ? errorId : undefined} disabled={isLocked} />
                    </label>
                  )}
                  {missing && <p id={errorId} className="account-error profile-link__name" role="alert">{missing.message}</p>}
                  <button type="button" className="soft-link" onClick={() => removeSocialLink(link.localId)} disabled={isLocked} aria-label={`Retirer le lien ${link.label}`}>Retirer</button>
                </div>
              )
            })}
            {form.socialLinks.length < 8 && (
              <button type="button" className="soft-button soft-button--outline soft-button--small" onClick={addSocialLink} disabled={isLocked}>Ajouter un lien</button>
            )}
          </div>

          <div className="profile-group">
            <h2>Ce que tu montres</h2>
            <PublicProfileOptInToggle checked={form.showBadges} disabled={isLocked} label="Mes badges" description="Gagnés en participant" onChange={checked => updateForm({ showBadges: checked })} />
            <PublicProfileOptInToggle checked={form.showPublicEvents} disabled={isLocked} label="Mes ateliers" description="Ceux à venir et ceux déjà suivis" onChange={checked => updateForm({ showPublicEvents: checked })} />
          </div>

          <div className="profile-group">
            <h2>L’adresse de ta page</h2>
            <label>
              {siteAddress}
              <input className="soft-field" value={form.profileName} onChange={event => updateProfileName(event.target.value)} onBlur={() => changeForm(current => ({ ...current, profileName: normalizePublicProfileName(current.profileName) }))} autoComplete="off" autoCapitalize="none" spellCheck={false} disabled={isLocked} />
              <small>Si tu la changes, pense à redonner le nouveau lien.</small>
            </label>
            {hasCustomProfileName && normalizedProfileName !== normalizePublicProfileName(form.displayName) && (
              <button type="button" className="soft-link" onClick={resetGeneratedProfileName} disabled={isLocked}>Reprendre mon nom</button>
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
            {!problem && <p className="profile-preview__note" role="status">{isSaving ? "J’enregistre…" : "Tout s’enregistre au fur et à mesure."}</p>}
          </div>
          {problem && (
            <p className="account-error" role="alert">
              {problem}{" "}
              {status === "unavailable" ? (
                <button type="button" className="soft-link" onClick={() => void loadProfile()}>Réessayer</button>
              ) : hasSaveFailed && error && (
                <button type="button" className="soft-link" onClick={() => void saveProfile()} disabled={isBusy || isSaving}>Réessayer</button>
              )}
            </p>
          )}
          <p className="profile-preview__note">Ton email, tes tickets et tes achats restent privés.</p>
        </div>
      </div>
    </section>
  )
}
