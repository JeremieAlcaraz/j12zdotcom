import type { PublicUserProfileDto } from "@jeremie/domain"

type PublicProfileViewProps = {
  profile: PublicUserProfileDto
}

const SOCIAL_LINK_LABELS: Record<string, string> = {
  website: "Site web",
  linkedin: "LinkedIn",
  instagram: "Instagram",
  youtube: "YouTube",
  github: "GitHub",
  x: "X",
  other: "Lien",
}

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? "")
    .join("") || "U"
}

function formatCommunitySince(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "membre de la communauté"

  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
  }).format(date)
}

export default function PublicProfileView({ profile }: PublicProfileViewProps) {
  const initials = getInitials(profile.displayName)
  const badges = profile.badges ?? []

  return (
    <article className="public-profile" aria-labelledby="public-profile-title">
      <div className="public-profile__halo" aria-hidden="true" />

      <header className="public-profile__hero">
        <div className="public-profile__avatar" aria-hidden="true">
          {profile.avatarUrl ? (
            <img src={profile.avatarUrl} alt="" loading="eager" decoding="async" />
          ) : (
            <span>{initials}</span>
          )}
        </div>

        <div className="public-profile__identity">
          <p className="public-profile__eyebrow">Profil public</p>
          <h1 id="public-profile-title">{profile.displayName}</h1>
          {profile.headline ? (
            <p className="public-profile__headline">{profile.headline}</p>
          ) : null}
          <p className="public-profile__slug">/u/{profile.profileName}</p>
        </div>
      </header>

      <div className="public-profile__grid">
        <section className="public-profile__card public-profile__card--main" aria-labelledby="public-profile-bio-title">
          <h2 id="public-profile-bio-title">À propos</h2>
          {profile.bio ? (
            <p>{profile.bio}</p>
          ) : (
            <p className="public-profile__muted">Cette personne n'a pas encore ajouté de bio publique.</p>
          )}
        </section>

        <aside className="public-profile__side" aria-label="Informations publiques">
          {profile.socialLinks.length > 0 ? (
            <section className="public-profile__card" aria-labelledby="public-profile-links-title">
              <h2 id="public-profile-links-title">Liens</h2>
              <ul className="public-profile__links">
                {profile.socialLinks.map(link => (
                  <li key={`${link.type}-${link.url}`}>
                    <a href={link.url} rel="me noopener noreferrer" target="_blank">
                      <span>{link.label || SOCIAL_LINK_LABELS[link.type] || "Lien"}</span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {profile.communitySince ? (
            <section className="public-profile__card public-profile__mini-card" aria-label="Ancienneté publique">
              <span className="public-profile__mini-label">Dans la communauté depuis</span>
              <strong>{formatCommunitySince(profile.communitySince)}</strong>
            </section>
          ) : null}

          {badges.length > 0 ? (
            <section className="public-profile__card" aria-labelledby="public-profile-badges-title">
              <h2 id="public-profile-badges-title">Badges publics</h2>
              <ul className="public-profile__badges">
                {badges.map(badge => (
                  <li key={badge.id}>
                    <span aria-hidden="true">{badge.icon ?? "✦"}</span>
                    <div>
                      <strong>{badge.label}</strong>
                      <p>{badge.description}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </article>
  )
}
