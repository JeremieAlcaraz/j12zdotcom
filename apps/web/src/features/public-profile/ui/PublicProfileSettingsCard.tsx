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
    return {
      ...emptyForm,
      displayName: defaultDisplayName?.trim() || "",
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

  useEffect(() => {
    if (window.location.hash === "#profil-public") {
      requestAnimationFrame(() => {
        document.getElementById("profil-public")?.scrollIntoView({ block: "start", behavior: "smooth" })
      })
    }
  }, [])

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

  async function saveProfile() {
    setStatus("saving")
    setError(null)
    setMessage(null)

    const parsedName = PublicProfileNameSchema.safeParse(form.profileName)
    if (!parsedName.success) {
      setStatus("idle")
      setError("Choisis une URL publique valide avant d'enregistrer.")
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

  return (
    <section id="profil-public" className="scroll-mt-24 rounded-2xl border border-base-300/80 bg-base-100 p-4" aria-labelledby="public-profile-settings-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id="public-profile-settings-title" className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
            Profil public
          </h3>
          <p className="mt-1 text-sm text-base-content/65">
            Choisis exactement ce qui devient visible sur ta page publique.
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${profile?.isPublic ? "bg-success/15 text-success" : "bg-base-200 text-base-content/60"}`}>
          {profile?.isPublic ? "Actif" : "Désactivé"}
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-primary/20 bg-primary/5 p-3 text-xs leading-relaxed text-base-content/70">
        Public uniquement : nom public, bio, headline, liens et badges si activés. Jamais ton email, ton rôle, ton wallet ou tes tickets.
      </div>

      <div className="mt-4 grid gap-3">
        <label className="grid gap-1 text-sm font-semibold text-base-content">
          URL publique
          <input
            value={form.profileName}
            onChange={event => updateForm({ profileName: event.target.value })}
            className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100"
            placeholder="mon-profil"
            autoComplete="off"
            disabled={isBusy}
          />
          <span className="text-xs font-normal text-base-content/55">
            Aperçu : <a className="underline underline-offset-2" href={normalizedProfileName ? `/u/${normalizedProfileName}` : "/u/mon-profil"}>{publicUrl}</a>
          </span>
          {form.profileName && !profileNameCheck.success && (
            <span className="text-xs font-medium text-error">URL invalide ou réservée.</span>
          )}
        </label>

        <label className="grid gap-1 text-sm font-semibold text-base-content">
          Nom public
          <input
            value={form.displayName}
            onChange={event => updateForm({ displayName: event.target.value })}
            className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100"
            maxLength={100}
            disabled={isBusy}
          />
        </label>

        <label className="grid gap-1 text-sm font-semibold text-base-content">
          Headline
          <input
            value={form.headline}
            onChange={event => updateForm({ headline: event.target.value })}
            className="input input-bordered h-11 rounded-xl border-base-300 bg-base-100"
            maxLength={120}
            placeholder="Ce que tu fais, en une phrase douce."
            disabled={isBusy}
          />
        </label>

        <label className="grid gap-1 text-sm font-semibold text-base-content">
          Bio
          <textarea
            value={form.bio}
            onChange={event => updateForm({ bio: event.target.value })}
            className="textarea textarea-bordered min-h-28 rounded-xl border-base-300 bg-base-100"
            maxLength={500}
            placeholder="Quelques lignes pour te présenter."
            disabled={isBusy}
          />
          <span className="text-xs font-normal text-base-content/50">{form.bio.length}/500</span>
        </label>

        <label className="flex items-start gap-3 rounded-xl border border-base-200/80 bg-base-200/35 p-3 text-sm text-base-content">
          <input
            type="checkbox"
            className="checkbox checkbox-primary mt-0.5"
            checked={form.showBadges}
            onChange={event => updateForm({ showBadges: event.target.checked })}
            disabled={isBusy}
          />
          <span>
            <strong className="block">Afficher mes badges publics</strong>
            <span className="text-xs text-base-content/60">Seulement les badges explicitement publics quand ils seront disponibles.</span>
          </span>
        </label>
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between gap-3">
          <h4 className="text-sm font-bold text-base-content">Liens sociaux</h4>
          <button type="button" className="btn btn-sm rounded-xl border-base-200 bg-base-100" onClick={addSocialLink} disabled={isBusy || form.socialLinks.length >= 8}>
            Ajouter
          </button>
        </div>

        <div className="mt-3 grid gap-2">
          {form.socialLinks.length === 0 ? (
            <p className="rounded-xl border border-base-200/70 bg-base-200/30 p-3 text-xs text-base-content/55">
              Aucun lien pour le moment.
            </p>
          ) : form.socialLinks.map(link => (
            <div key={link.localId} className="grid gap-2 rounded-xl border border-base-200/80 bg-base-100 p-3">
              <div className="grid gap-2 sm:grid-cols-[8rem_1fr]">
                <select
                  value={link.type}
                  onChange={event => updateSocialLink(link.localId, { type: event.target.value as PublicProfileSocialLinkType })}
                  className="select select-bordered h-10 min-h-10 rounded-xl border-base-300 bg-base-100"
                  disabled={isBusy}
                >
                  {SOCIAL_LINK_TYPES.map(type => <option key={type.value} value={type.value}>{type.label}</option>)}
                </select>
                <input
                  value={link.label}
                  onChange={event => updateSocialLink(link.localId, { label: event.target.value })}
                  className="input input-bordered h-10 rounded-xl border-base-300 bg-base-100"
                  placeholder="Label"
                  maxLength={60}
                  disabled={isBusy}
                />
              </div>
              <div className="grid gap-2 sm:grid-cols-[1fr_auto]">
                <input
                  value={link.url}
                  onChange={event => updateSocialLink(link.localId, { url: event.target.value })}
                  className="input input-bordered h-10 rounded-xl border-base-300 bg-base-100"
                  placeholder="https://..."
                  type="url"
                  disabled={isBusy}
                />
                <button type="button" className="btn btn-sm rounded-xl border-error/30 bg-error/10 text-error" onClick={() => removeSocialLink(link.localId)} disabled={isBusy}>
                  Retirer
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {(error || message) && (
        <p className={`mt-4 rounded-xl border p-3 text-sm font-medium ${error ? "border-error/30 bg-error/10 text-error" : "border-success/30 bg-success/10 text-success"}`}>
          {error ?? message}
        </p>
      )}

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <button type="button" className="btn rounded-xl border-base-200 bg-base-100" onClick={() => void saveProfile()} disabled={isBusy}>
          {status === "saving" ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button type="button" className="btn rounded-xl border-0 bg-primary text-primary-content hover:bg-primary/90" onClick={() => void publishProfile()} disabled={!canPublish}>
          {profile?.isPublic ? "Republier" : "Activer"}
        </button>
        <button type="button" className="btn rounded-xl border-base-200 bg-base-100" onClick={() => void unpublishProfile()} disabled={isBusy || !profile?.isPublic}>
          Désactiver
        </button>
      </div>
    </section>
  )
}
