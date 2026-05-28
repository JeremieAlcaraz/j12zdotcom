import { useEffect, useMemo, useState } from "react"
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
} from "../api/publicProfileSettingsApi"

type PublicProfileSettingsCardProps = {
  defaultDisplayName?: string
}

type SocialLinkDraft = PublicProfileSocialLink & { localId: string }

type FormState = {
  profileName: string
  displayName: string
  headline: string
  bio: string
  showBadges: boolean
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
  headline: "",
  bio: "",
  showBadges: false,
  socialLinks: [],
}

function toDraftLinks(links: PublicProfileSocialLink[] = []): SocialLinkDraft[] {
  return links.map((link, index) => ({ ...link, localId: `${index}-${link.type}-${link.url}` }))
}

function toFormState(profile: EditablePublicProfile | null, defaultDisplayName?: string): FormState {
  if (!profile) {
    const displayName = defaultDisplayName?.trim() || ""
    return {
      ...emptyForm,
      profileName: normalizePublicProfileName(displayName),
      displayName,
    }
  }

  return {
    profileName: profile.profileName,
    displayName: profile.displayName,
    headline: profile.headline ?? "",
    bio: profile.bio ?? "",
    showBadges: profile.visibility.showBadges,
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

export default function PublicProfileSettingsCard({ defaultDisplayName }: PublicProfileSettingsCardProps) {
  const [profile, setProfile] = useState<EditablePublicProfile | null>(null)
  const [form, setForm] = useState<FormState>(() => toFormState(null, defaultDisplayName))
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "publishing">("loading")
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isEditingSlug, setIsEditingSlug] = useState(false)
  const [hasCustomProfileName, setHasCustomProfileName] = useState(false)

  useEffect(() => {
    let mounted = true

    async function loadProfile() {
      setStatus("loading")
      setError(null)
      try {
        const loaded = await getMyPublicProfile()
        if (!mounted) return
        setProfile(loaded)
        setForm(toFormState(loaded, defaultDisplayName))
        setHasCustomProfileName(Boolean(loaded?.profileName))
        setIsEditingSlug(false)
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
  }, [defaultDisplayName])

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

  async function saveProfile() {
    setStatus("saving")
    setError(null)
    setMessage(null)

    const parsedName = PublicProfileNameSchema.safeParse(form.profileName)
    if (!parsedName.success) {
      setStatus("idle")
      setError("Choisis une adresse publique valide avant d'enregistrer.")
      return null
    }

    if (!form.displayName.trim()) {
      setStatus("idle")
      setError("Ajoute un nom public avant d'enregistrer.")
      return null
    }

    const links = sanitizeSocialLinks(form.socialLinks)
    const linkError = validateSocialLinks(links)
    if (linkError) {
      setStatus("idle")
      setError(linkError)
      return null
    }

    try {
      const saved = await saveMyPublicProfile({
        profileName: parsedName.data,
        displayName: form.displayName.trim(),
        headline: form.headline.trim() || null,
        bio: form.bio.trim() || null,
        socialLinks: links,
        visibility: { showBadges: form.showBadges },
      })
      setProfile(saved)
      setForm(toFormState(saved, defaultDisplayName))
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
      setProfile(published)
      setForm(toFormState(published, defaultDisplayName))
      setMessage("Profil public activé. Tu peux partager ton URL.")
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
      setProfile(unpublished)
      setForm(toFormState(unpublished, defaultDisplayName))
      setMessage("Profil public désactivé.")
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
  const previewHeadline = form.headline.trim() || "Ta headline apparaîtra ici."
  const previewBio = form.bio.trim() || "Ta bio publique apparaîtra ici."
  const previewLinks = sanitizeSocialLinks(form.socialLinks).filter(link => link.label && link.url)
  const previewInitials = getInitials(previewDisplayName)
  const canOpenPublicProfile = profileNameCheck.success && Boolean(normalizedProfileName)

  return (
    <section className="rounded-3xl border border-base-content/10 bg-base-100 p-4 shadow-sm shadow-base-content/5 sm:p-5" aria-labelledby="public-profile-settings-title">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-base-content/10 pb-4">
        <div>
          <h3 id="public-profile-settings-title" className="text-sm font-black uppercase tracking-wide text-base-content">
            Éditeur de profil
          </h3>
          <p className="mt-1 text-sm font-medium leading-relaxed text-base-content/80">
            Remplis à gauche, vérifie le rendu public à droite.
          </p>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-black ${profile?.isPublic ? "border-success/35 bg-success/15 text-success" : "border-base-content/10 bg-base-200/80 text-base-content/80"}`}>
          {profile?.isPublic ? "Publié" : "Désactivé"}
        </span>
      </div>

      <div className="public-profile-editor-layout mt-5 grid gap-5 lg:items-start">
        <div className="min-w-0">
          <div className="rounded-2xl border border-primary/30 bg-primary/10 p-3 text-sm font-medium leading-relaxed text-base-content/85">
            Prépare ta page publique. Rien n’est publié sans ton accord.
          </div>

          <div className="mt-4 grid gap-3">
            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Nom public
              <input value={form.displayName} onChange={event => updateDisplayName(event.target.value)} className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100" maxLength={100} disabled={isBusy} />
            </label>

            <div className="rounded-2xl border border-base-content/10 bg-base-200/55 p-3">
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

            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Headline
              <input value={form.headline} onChange={event => updateForm({ headline: event.target.value })} className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100" maxLength={120} placeholder="Ce que tu fais, en une phrase douce." disabled={isBusy} />
            </label>

            <label className="grid gap-1 text-sm font-semibold text-base-content">
              Bio
              <textarea value={form.bio} onChange={event => updateForm({ bio: event.target.value })} className="textarea textarea-bordered min-h-28 rounded-xl border-base-300 bg-base-100" maxLength={500} placeholder="Quelques lignes pour te présenter." disabled={isBusy} />
              <span className="text-xs font-semibold text-base-content/70">{form.bio.length}/500</span>
            </label>

            <label className="flex items-start gap-3 rounded-xl border border-base-content/10 bg-base-200/70 p-3 text-sm text-base-content">
              <input type="checkbox" className="checkbox checkbox-primary mt-0.5" checked={form.showBadges} onChange={event => updateForm({ showBadges: event.target.checked })} disabled={isBusy} />
              <span>
                <strong className="block">Afficher mes badges publics</strong>
                <span className="text-xs font-medium text-base-content/75">Seulement les badges explicitement publics quand ils seront disponibles.</span>
              </span>
            </label>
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

          {(error || message) && <p className={`mt-4 rounded-xl border p-3 text-sm font-medium ${error ? "border-error/30 bg-error/10 text-error" : "border-success/30 bg-success/10 text-success"}`}>{error ?? message}</p>}

          <div className="mt-5 grid gap-2 border-t border-base-content/10 pt-4 sm:grid-cols-3">
            <button type="button" className="btn rounded-xl border-base-content/15 bg-base-100 text-base-content disabled:bg-base-200/70 disabled:text-base-content/70" onClick={() => void saveProfile()} disabled={isBusy}>{status === "saving" ? "Enregistrement..." : "Enregistrer"}</button>
            <button type="button" className="btn rounded-xl border-0 bg-primary text-primary-content hover:bg-primary/90" onClick={() => void publishProfile()} disabled={!canPublish}>{profile?.isPublic ? "Republier" : "Activer"}</button>
            <button type="button" className="btn rounded-xl border-base-content/15 bg-base-100 text-base-content disabled:bg-base-200/70 disabled:text-base-content/70" onClick={() => void unpublishProfile()} disabled={isBusy || !profile?.isPublic}>Désactiver</button>
          </div>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-3xl border border-base-content/10 bg-base-200/45 p-4 shadow-sm shadow-base-content/5">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-black uppercase tracking-wide text-base-content">Preview publique</p>
              <span className={`rounded-full border px-2.5 py-1 text-[11px] font-black ${profile?.isPublic ? "border-success/35 bg-success/15 text-success" : "border-base-content/10 bg-base-100/80 text-base-content/75"}`}>{profile?.isPublic ? "Publié" : "Brouillon"}</span>
            </div>
            <div className="mt-4 rounded-3xl border border-base-content/10 bg-base-100 p-4">
              <div className="flex items-start gap-3">
                <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-primary/25 bg-primary/15 text-xl font-black text-base-content">{previewInitials}</div>
                <div className="min-w-0">
                  <h4 className="truncate text-xl font-black leading-tight text-base-content">{previewDisplayName}</h4>
                  <p className="mt-1 text-sm font-medium leading-relaxed text-base-content/80">{previewHeadline}</p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-base-content/78">{previewBio}</p>
              {previewLinks.length > 0 ? (
                <ul className="mt-4 grid gap-2">
                  {previewLinks.slice(0, 4).map(link => (
                    <li key={`${link.type}-${link.url}`}><a className="flex items-center justify-between rounded-xl border border-base-content/10 bg-base-200/70 px-3 py-2 text-sm font-bold text-base-content" href={link.url} target="_blank" rel="noreferrer"><span className="truncate">{link.label}</span><span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              ) : <p className="mt-4 rounded-xl border border-base-content/10 bg-base-200/60 p-3 text-xs font-medium text-base-content/70">Tes liens publics apparaîtront ici.</p>}
            </div>
            <div className="mt-4 rounded-2xl border border-primary/25 bg-primary/10 p-3 text-xs font-medium leading-relaxed text-base-content/80">Email, rôle, wallet et tickets ne sont jamais affichés sur la page publique.</div>
            <div className="mt-4 grid gap-2">
              <p className="truncate rounded-xl border border-base-content/10 bg-base-100 px-3 py-2 text-xs font-semibold text-base-content/75">{publicUrl}</p>
              <a className={`btn h-10 rounded-xl ${canOpenPublicProfile ? "border-0 bg-primary text-primary-content hover:bg-primary/90" : "pointer-events-none border-base-content/10 bg-base-200/70 text-base-content/60"}`} href={canOpenPublicProfile ? `/u/${normalizedProfileName}` : "/auth/profile"} aria-disabled={!canOpenPublicProfile}>Voir le profil public</a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}