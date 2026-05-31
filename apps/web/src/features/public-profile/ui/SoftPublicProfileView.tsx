import type { PublicUserProfileDto } from "@jeremie/domain"
import { FALLBACK_BADGES, SvgBadgeDefinitions, badgeDtoToSoftBadge } from "./SoftProfileBadges"
import SoftProfileEvents, { FALLBACK_EVENTS } from "./SoftProfileEvents"
import SoftProfileSidebar from "./SoftProfileSidebar"

type SoftPublicProfileViewProps = {
  profile: PublicUserProfileDto
  mode?: "page" | "preview"
}

export default function SoftPublicProfileView({ profile, mode = "page" }: SoftPublicProfileViewProps) {
  const badges = profile.badges?.length
    ? profile.badges.slice(0, 12).map(badgeDtoToSoftBadge)
    : mode === "preview" ? FALLBACK_BADGES : []
  const events = profile.events?.length ? profile.events : mode === "preview" ? FALLBACK_EVENTS : []
  const headline = profile.headline || "Designer d'expériences calmes pour mieux travailler sans s'épuiser."
  const bio = profile.bio || "J'explore les rituels, outils et espaces numériques qui aident à avancer avec clarté, attention et douceur."

  return (
    <article className={`soft-public-profile${mode === "preview" ? " soft-public-profile--preview" : ""}`} aria-labelledby="public-profile-title">
      <SvgBadgeDefinitions />

      <SoftProfileSidebar
        avatarUrl={profile.avatarUrl}
        badges={badges}
        bio={bio}
        displayName={profile.displayName}
        headline={headline}
        mode={mode}
        socialLinks={profile.socialLinks}
      />

      <main className="soft-profile-content">
        <div className="soft-profile-content__inner">
          <SoftProfileEvents events={events} />

          <footer className="soft-profile-footer">
            <span>Inspiré par la lenteur créative</span>
            <span>/u/{profile.profileName}</span>
          </footer>
        </div>
      </main>
    </article>
  )
}
