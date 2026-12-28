import { useEffect, useState } from "react"
import type { PublicUserProfileDto } from "@jeremie/domain"
import { getPublishedProfile, type EditablePublicProfile } from "../api/publicProfileSettingsApi"
import { describeBadge, eventSummary, getInitials } from "./publicProfileDisplay"

type PublicProfilePreviewProps = {
  address: string
  avatarUrl: string
  displayName: string
  headline: string
  bio: string
  showBadges: boolean
  showPublicEvents: boolean
  /** Dernière version enregistrée : badges et ateliers viennent de la vraie page, une fois en ligne. */
  saved: EditablePublicProfile | null
}

export default function PublicProfilePreview({ address, avatarUrl, displayName, headline, bio, showBadges, showPublicEvents, saved }: PublicProfilePreviewProps) {
  const [published, setPublished] = useState<PublicUserProfileDto | null>(null)
  const publishedName = saved?.isPublic ? saved.profileName : null

  useEffect(() => {
    if (!publishedName) {
      setPublished(null)
      return undefined
    }
    let mounted = true
    getPublishedProfile(publishedName)
      .then(loaded => { if (mounted) setPublished(loaded) })
      .catch(() => { if (mounted) setPublished(null) })
    return () => { mounted = false }
  }, [publishedName, saved?.visibility.showBadges, saved?.visibility.showPublicEvents])

  const badges = showBadges ? published?.badges ?? [] : []
  const event = showPublicEvents ? published?.events?.[0] : undefined
  const waitsForPublication = !publishedName && (showBadges || showPublicEvents)

  return (
    <div className="profile-frame">
      <p className="profile-frame__address"><i /><i /><i /><span>{address}</span></p>
      <div className="profile-frame__hero" data-tone="lilac">
        <div className="public-photo">
          {avatarUrl ? <img src={avatarUrl} alt="" /> : <span aria-hidden="true">{getInitials(displayName)}</span>}
        </div>
        <div>
          <h3>{displayName || "Ton nom"}</h3>
          {headline && <p>{headline}</p>}
        </div>
      </div>
      {(bio || badges.length > 0 || event || waitsForPublication) && (
        <div className="profile-frame__body">
          {bio && <p>{bio}</p>}
          {badges.length > 0 && (
            <ul>
              {badges.map(badge => {
                const { label, image } = describeBadge(badge)
                return <li key={badge.id}><img src={image} alt={label} title={label} /></li>
              })}
            </ul>
          )}
          {event && (
            <p className="profile-frame__event" data-tone="sun">
              <b>{event.title}</b>
              {eventSummary(event)}
            </p>
          )}
          {waitsForPublication && <p className="soft-meta">Tes badges et tes ateliers s’ajoutent ici une fois ta page en ligne.</p>}
        </div>
      )}
    </div>
  )
}
