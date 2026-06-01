import type { PublicProfileSocialLink } from "@jeremie/domain"
import SoftProfileSocialLinks from "./SoftProfileSocialLinks"
import { SoftProfileBadges, type SoftBadge } from "./SoftProfileBadges"

function getInitials(displayName: string): string {
  return displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0]?.toUpperCase() ?? "")
    .join("") || "U"
}

type SoftProfileSidebarProps = {
  avatarUrl?: string | null
  badges: SoftBadge[]
  bio: string
  displayName: string
  headline: string
  mode: "page" | "preview"
  socialLinks: PublicProfileSocialLink[]
}

export default function SoftProfileSidebar({
  avatarUrl,
  badges,
  bio,
  displayName,
  headline,
  mode,
  socialLinks,
}: SoftProfileSidebarProps) {
  const initials = getInitials(displayName)
  const sidebarStyle = mode === "preview"
    ? { position: "relative", height: "auto", minHeight: "42rem", overflow: "visible" } as const
    : { position: "relative", height: "auto", minHeight: "calc(100vh - 5rem)", overflow: "visible" } as const

  return (
    <aside
      className="soft-profile-sidebar"
      aria-label="Identité publique"
      style={sidebarStyle}
    >
      <div className="soft-profile-sidebar__glow soft-profile-sidebar__glow--sage" aria-hidden="true" />
      <div className="soft-profile-sidebar__glow soft-profile-sidebar__glow--rose" aria-hidden="true" />

      <div className="soft-profile-avatar" aria-hidden={avatarUrl ? undefined : true}>
        <div className="soft-profile-avatar__halo" aria-hidden="true" />
        {avatarUrl ? (
          <img src={avatarUrl} alt="" loading="eager" decoding="async" />
        ) : (
          <span>{initials}</span>
        )}
      </div>

      <h1 id="public-profile-title" className="soft-profile-name">{displayName}</h1>
      <p className="soft-profile-headline">{headline}</p>
      <p className="soft-profile-bio">{bio}</p>

      <SoftProfileBadges badges={badges} />
      <SoftProfileSocialLinks links={socialLinks} mode={mode} />
    </aside>
  )
}
